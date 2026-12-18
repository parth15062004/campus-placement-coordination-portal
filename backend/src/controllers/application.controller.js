import { Application } from '../models/Application.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RecruitmentService } from '../services/recruitment.service.js';
import { AuthService } from '../services/auth.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class ApplicationController {
  static async getApplications(req, res, next) {
    try {
      const role = AuthService.normalizeRole(req.user.role);
      const query = {};

      if (role === 'STUDENT') {
        const student = await StudentProfile.findOne({
          $or: [
            { userId: String(req.user._id) },
            { userId: req.user._id },
            ...(req.user.studentProfileId ? [{ _id: req.user.studentProfileId }] : [])
          ]
        });
        const aliases = [
          String(req.user._id),
          req.user.email,
          req.user.studentProfileId,
          req.user.studentId,
          student?.prnNumber,
          student?.studentId,
          student?._id ? String(student._id) : null
        ].filter(Boolean);
        query.$or = aliases.map(id => ({ studentId: id }));
      } else if (role === 'COMPANY_RECRUITER') {
        if (req.user.companyId) {
          query.$or = [{ companyId: req.user.companyId }, { companyId: String(req.user.companyId) }];
        }
      } else if (role === 'DEPARTMENT_COORDINATOR') {
        if (req.user.departmentCode) {
          const deptMap = {
            CSE: 'Computer Science and Engineering',
            COMP: 'Computer Science and Engineering',
            IT: 'Information Technology',
            ENTC: 'Electronics and Telecommunication Engineering',
            MECH: 'Mechanical Engineering',
            CHEM: 'Chemical Engineering'
          };
          const deptName = deptMap[req.user.departmentCode] || req.user.departmentCode;
          query.$or = [{ studentDepartment: deptName }, { studentDepartment: req.user.departmentCode }];
        }
      }

      const list = await Application.find(query).sort({ appliedAt: -1 }).lean();
      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async apply(req, res, next) {
    try {
      const { driveId, resumeVersionId } = req.body;
      const app = await RecruitmentService.applyToDrive(driveId, req.user._id, resumeVersionId);
      return successResponse(res, app, 'Application submitted successfully', 201);
    } catch (err) {
      const statusCode = err.message && err.message.toLowerCase().includes('already') ? 409 : 400;
      return errorResponse(res, err.message, statusCode);
    }
  }

  static async updateStage(req, res, next) {
    try {
      const { id } = req.params;
      const { stage, note } = req.body;
      const app = await RecruitmentService.updateApplicationStage(id, stage, note, req.user);
      return successResponse(res, app, `Application moved to ${stage}`);
    } catch (err) {
      next(err);
    }
  }

  static async shortlist(req, res, next) {
    try {
      const { id } = req.params;
      const app = await RecruitmentService.updateApplicationStage(
        id,
        'SHORTLISTED',
        `Candidate shortlisted by ${req.user.name}`,
        req.user
      );
      return successResponse(res, app, 'Candidate shortlisted successfully');
    } catch (err) {
      next(err);
    }
  }

  static async select(req, res, next) {
    try {
      const { id } = req.params;
      const app = await RecruitmentService.updateApplicationStage(
        id,
        'SELECTED',
        `Candidate selected for offer by ${req.user.name}`,
        req.user
      );
      return successResponse(res, app, 'Candidate selected for employment offer');
    } catch (err) {
      next(err);
    }
  }

  static async reject(req, res, next) {
    try {
      const { id } = req.params;
      const app = await RecruitmentService.updateApplicationStage(
        id,
        'REJECTED',
        `Application closed by ${req.user.name}`,
        req.user
      );
      return successResponse(res, app, 'Application marked as rejected');
    } catch (err) {
      next(err);
    }
  }
}
