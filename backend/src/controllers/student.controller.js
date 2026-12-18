import { StudentService } from '../services/student.service.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { StorageService } from '../services/storage.service.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { AuthService } from '../services/auth.service.js';
import { buildIdQuery } from '../utils/queryHelper.js';

export class StudentController {
  static async getMyProfile(req, res, next) {
    try {
      const profile = await StudentService.getProfileByUserId(req.user._id);
      if (!profile) {
        return errorResponse(res, 'Student profile not found', 404);
      }
      return successResponse(res, profile);
    } catch (err) {
      next(err);
    }
  }

  static async updateMyProfile(req, res, next) {
    try {
      const updated = await StudentService.updateProfile(req.user._id, req.body);
      return successResponse(res, updated, 'Student profile updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async updateMyAcademics(req, res, next) {
    try {
      const updated = await StudentService.updateAcademics(req.user._id, req.body);
      return successResponse(res, updated, 'Academic performance and semester records updated');
    } catch (err) {
      next(err);
    }
  }

  static async uploadPhoto(req, res, next) {
    try {
      if (!req.file) {
        return errorResponse(res, 'Please provide an image file', 400);
      }
      const result = await StudentService.uploadProfilePhoto(
        req.user._id,
        req.file.buffer,
        req.file.originalname
      );
      return successResponse(res, result, 'Profile photograph updated successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getPhoto(req, res, next) {
    try {
      const { storageKey } = req.params;
      const buffer = await StorageService.getFile('PROFILE_PHOTO', storageKey);
      if (!buffer) {
        return errorResponse(res, 'Photo not found', 404);
      }
      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(buffer);
    } catch (err) {
      next(err);
    }
  }

  static async getAllStudents(req, res, next) {
    try {
      const role = AuthService.normalizeRole(req.user.role);
      const query = {};

      // Department coordinator is scoped strictly to own department
      if (role === 'DEPARTMENT_COORDINATOR') {
        const deptCode = req.user.departmentCode;
        if (deptCode) {
          // Map short code to department name if necessary
          const deptMap = {
            CSE: 'Computer Science and Engineering',
            COMP: 'Computer Science and Engineering',
            IT: 'Information Technology',
            ENTC: 'Electronics and Telecommunication Engineering',
            MECH: 'Mechanical Engineering',
            CHEM: 'Chemical Engineering'
          };
          const deptName = deptMap[deptCode] || deptCode;
          query.$or = [{ department: deptName }, { department: deptCode }];
        }
      }

      const list = await StudentProfile.find(query).sort({ graduationBatch: -1, name: 1 }).lean();
      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async getStudentById(req, res, next) {
    try {
      const { id } = req.params;
      const profile = await StudentProfile.findOne(buildIdQuery(id, ['studentId', 'prnNumber'])).lean();

      if (!profile) {
        return errorResponse(res, 'Student profile not found', 404);
      }

      // If department coordinator, verify student belongs to own department
      const role = AuthService.normalizeRole(req.user.role);
      if (role === 'DEPARTMENT_COORDINATOR') {
        const deptCode = req.user.departmentCode;
        if (deptCode && !profile.department.toLowerCase().includes(deptCode.toLowerCase())) {
          return errorResponse(res, 'Access denied: Candidate belongs to another academic department', 403);
        }
      }

      return successResponse(res, profile);
    } catch (err) {
      next(err);
    }
  }
}
