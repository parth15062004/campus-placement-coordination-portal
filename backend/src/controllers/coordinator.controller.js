import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { hashPassword } from '../utils/password.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { buildIdQuery } from '../utils/queryHelper.js';

export class CoordinatorController {
  static async getCoordinators(req, res, next) {
    try {
      const coordinators = await User.find({
        role: { $in: ['DEPARTMENT_COORDINATOR', 'DEPT_COORDINATOR'] }
      }).select('-passwordHash').lean();

      const formatted = coordinators.map(c => ({
        ...c,
        id: String(c._id),
        status: c.accountStatus || (c.isActive ? 'ACTIVE' : 'INACTIVE'),
        department: c.department || c.departmentCode || 'Computer Science and Engineering',
        assignedBatch: 2026
      }));

      return successResponse(res, formatted);
    } catch (err) {
      next(err);
    }
  }

  static async createCoordinator(req, res, next) {
    try {
      const { name, email, department, departmentCode, phone, batch } = req.body;
      const normalizedEmail = email.trim().toLowerCase();

      const existing = await User.findOne({ normalizedEmail });
      if (existing) {
        return errorResponse(res, 'A user account with this email already exists', 409);
      }

      // Default temporary password
      const tempPassword = 'coord' + Math.floor(100 + Math.random() * 900);
      const passwordHash = await hashPassword(tempPassword);

      const code = departmentCode || (department ? department.slice(0, 4).toUpperCase() : 'DEPT');

      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        normalizedEmail,
        passwordHash,
        role: 'DEPARTMENT_COORDINATOR',
        departmentCode: code,
        accountStatus: 'ACTIVE',
        isActive: true,
        phone: phone || '',
        designation: 'Department Placement Coordinator',
        mustChangePassword: true
      });

      // Update or link department
      await Department.findOneAndUpdate(
        { code },
        {
          coordinatorName: name.trim(),
          coordinatorEmail: normalizedEmail,
          coordinatorPhone: phone || ''
        },
        { upsert: false }
      );

      const doc = user.toObject();
      delete doc.passwordHash;
      doc.tempPassword = tempPassword; // Returned once for administrator review

      return successResponse(res, doc, `Department coordinator provisioned. Temporary password: ${tempPassword}`, 201);
    } catch (err) {
      next(err);
    }
  }

  static async toggleCoordinatorStatus(req, res, next) {
    try {
      const { id } = req.params;
      const user = await User.findOne({
        ...buildIdQuery(id),
        role: { $in: ['DEPARTMENT_COORDINATOR', 'DEPT_COORDINATOR'] }
      });

      if (!user) {
        return errorResponse(res, 'Coordinator not found', 404);
      }

      const newStatus = user.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      user.accountStatus = newStatus;
      user.isActive = newStatus === 'ACTIVE';
      await user.save();

      return successResponse(res, {
        id: String(user._id),
        _id: user._id,
        name: user.name,
        email: user.email,
        status: user.accountStatus,
        accountStatus: user.accountStatus,
        isActive: user.isActive,
        department: user.department || user.departmentCode || 'Computer Science and Engineering',
        assignedBatch: 2026
      }, `Coordinator status updated to ${newStatus}`);
    } catch (err) {
      next(err);
    }
  }
}
