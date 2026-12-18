import { Interview } from '../models/Interview.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RecruitmentService } from '../services/recruitment.service.js';
import { AuthService } from '../services/auth.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class InterviewController {
  static async getInterviews(req, res, next) {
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

      let list = await Interview.find(query).sort({ scheduledTime: 1 }).lean();

      // Section 19: For students, confirm there is NO external join meeting link exposed
      if (role === 'STUDENT') {
        list = list.map(inv => {
          const { meetingUrlOrVenue, ...safeInv } = inv;
          return {
            ...safeInv,
            venueOrMode: inv.mode === 'IN_PERSON' ? 'On-Campus Placement Cell' : 'Corporate Virtual Panel'
          };
        });
      }

      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async scheduleInterview(req, res, next) {
    try {
      const inv = await RecruitmentService.scheduleInterview(req.body, req.user);
      return successResponse(res, inv, 'Interview round scheduled successfully', 201);
    } catch (err) {
      next(err);
    }
  }
}
