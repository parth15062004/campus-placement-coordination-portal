import { errorResponse } from '../utils/response.js';
import { AuthService } from '../services/auth.service.js';

/**
 * Restricts access to specific canonical user roles.
 */
export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }

    const canonicalRole = AuthService.normalizeRole(req.user.role);

    // Section 13: Department Coordinator is STRICTLY READ ONLY
    // Rejects all mutations (POST, PUT, PATCH, DELETE)
    if (canonicalRole === 'DEPARTMENT_COORDINATOR' && req.method !== 'GET') {
      return errorResponse(res, 'Access denied: Department Coordinators have strictly read-only permissions.', 403);
    }

    const normalizedAllowed = allowedRoles.map(r => AuthService.normalizeRole(r));
    if (!normalizedAllowed.includes(canonicalRole)) {
      return errorResponse(res, `Forbidden: Role '${canonicalRole}' is not authorized for this resource.`, 403);
    }

    next();
  };
}

/**
 * Ensures Company Recruiters access only their own company's resources.
 */
export function enforceCompanyScope(req, res, next) {
  if (!req.user) {
    return errorResponse(res, 'Authentication required', 401);
  }

  const role = AuthService.normalizeRole(req.user.role);
  if (role === 'COMPANY_RECRUITER') {
    if (!req.user.companyId) {
      return errorResponse(res, 'Recruiter has no company assigned', 403);
    }
    // Attach companyId for query scoping
    req.scopedCompanyId = req.user.companyId;
  }
  next();
}

/**
 * Ensures Department Coordinators access only their own department's students/data.
 */
export function enforceDepartmentScope(req, res, next) {
  if (!req.user) {
    return errorResponse(res, 'Authentication required', 401);
  }

  const role = AuthService.normalizeRole(req.user.role);
  if (role === 'DEPARTMENT_COORDINATOR') {
    if (req.method !== 'GET') {
      return errorResponse(res, 'Access denied: Department Coordinators are strictly read-only.', 403);
    }
    req.scopedDepartmentCode = req.user.departmentCode;
  }
  next();
}
