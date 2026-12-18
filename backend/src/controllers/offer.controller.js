import { Offer } from '../models/Offer.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RecruitmentService } from '../services/recruitment.service.js';
import { AuthService } from '../services/auth.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class OfferController {
  static async getOffers(req, res, next) {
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

      const list = await Offer.find(query).sort({ createdAt: -1 }).lean();
      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async issueOffer(req, res, next) {
    try {
      const offer = await RecruitmentService.issueOffer(req.body, req.user);
      return successResponse(res, offer, 'Campus placement offer extended to candidate', 201);
    } catch (err) {
      next(err);
    }
  }

  static async respondToOffer(req, res, next) {
    try {
      const { id } = req.params;
      const { decision, reason } = req.body;
      const offer = await RecruitmentService.respondToOffer(id, decision, reason, req.user);
      return successResponse(res, offer, `Offer successfully marked as ${decision}`);
    } catch (err) {
      const statusCode = err.message && err.message.toLowerCase().includes('access denied') ? 403 : 400;
      return errorResponse(res, err.message, statusCode);
    }
  }

  static async confirmPlacement(req, res, next) {
    try {
      const { id } = req.params;
      const offer = await RecruitmentService.confirmPlacement(id, req.user);
      return successResponse(res, offer, 'Institutional placement officially confirmed');
    } catch (err) {
      return errorResponse(res, err.message, 400);
    }
  }
}
