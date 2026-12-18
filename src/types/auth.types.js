/**
 * User roles and authentication definitions for Campus Placement Coordination Portal
 * Four canonical active roles across three public login gateways.
 */

export const USER_ROLES = {
    STUDENT: 'STUDENT',
    CRPC_COORDINATOR: 'CRPC_COORDINATOR',
    DEPARTMENT_COORDINATOR: 'DEPARTMENT_COORDINATOR',
    COMPANY_RECRUITER: 'COMPANY_RECRUITER'
};

/**
 * Normalizes any legacy or variant role string to one of the four active roles.
 * Provides rock-solid backward compatibility for cached localStorage sessions and legacy mocks.
 *
 * @param {string} role
 * @returns {string} Normalized canonical role
 */
export function normalizeRole(role) {
    if (!role) return USER_ROLES.STUDENT;
    const r = String(role).trim().toUpperCase();

    // Map CRPC administrative roles to CRPC_COORDINATOR
    if (r === 'CRPC_SUPER_ADMIN' || r === 'CRPC_OFFICER' || r === 'CRPC_COORDINATOR' || r === 'PLACEMENT_OFFICER' || r === 'SUPER_ADMIN') {
        return USER_ROLES.CRPC_COORDINATOR;
    }

    // Map Department Coordinator variants to DEPARTMENT_COORDINATOR
    if (r === 'DEPT_COORDINATOR' || r === 'DEPARTMENT_COORDINATOR' || r === 'COORDINATOR') {
        return USER_ROLES.DEPARTMENT_COORDINATOR;
    }

    // Map Company roles to COMPANY_RECRUITER
    if (r === 'COMPANY_INTERVIEWER' || r === 'COMPANY_RECRUITER' || r === 'RECRUITER' || r === 'INTERVIEWER') {
        return USER_ROLES.COMPANY_RECRUITER;
    }

    if (r === 'STUDENT') {
        return USER_ROLES.STUDENT;
    }

    return USER_ROLES.STUDENT;
}
