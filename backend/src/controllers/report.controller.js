import { StudentProfile } from '../models/StudentProfile.js';
import { PlacementDrive } from '../models/PlacementDrive.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Offer } from '../models/Offer.js';
import { PlacementRecord } from '../models/PlacementRecord.js';
import { AuditLog } from '../models/AuditLog.js';
import { AuthService } from '../services/auth.service.js';
import { successResponse } from '../utils/response.js';

export class ReportController {
  static async getOverview(req, res, next) {
    try {
      const role = AuthService.normalizeRole(req.user.role);
      const studentQuery = {};
      const appQuery = {};

      if (role === 'DEPARTMENT_COORDINATOR' && req.user.departmentCode) {
        const deptMap = {
          CSE: 'Computer Science and Engineering',
          COMP: 'Computer Science and Engineering',
          IT: 'Information Technology',
          ENTC: 'Electronics and Telecommunication Engineering',
          MECH: 'Mechanical Engineering',
          CHEM: 'Chemical Engineering'
        };
        const deptName = deptMap[req.user.departmentCode] || req.user.departmentCode;
        studentQuery.$or = [{ department: deptName }, { department: req.user.departmentCode }];
        appQuery.$or = [{ studentDepartment: deptName }, { studentDepartment: req.user.departmentCode }];
      }

      const totalStudents = await StudentProfile.countDocuments(studentQuery);
      const seekingStudents = await StudentProfile.countDocuments({ ...studentQuery, placementStatus: 'SEEKING' });
      const placedStudents = await StudentProfile.countDocuments({ ...studentQuery, placementStatus: 'PLACED' });

      const activeDrivesCount = await PlacementDrive.countDocuments({ status: 'PUBLISHED' });
      const totalApplications = await Application.countDocuments(appQuery);
      const shortlistedCount = await Application.countDocuments({ ...appQuery, currentStage: 'SHORTLISTED' });
      const interviewsCount = await Interview.countDocuments();

      const totalOffersIssued = await Offer.countDocuments();
      const totalOffersAccepted = await Offer.countDocuments({ status: 'ACCEPTED' });
      const confirmedPlacements = await Offer.countDocuments({ placementConfirmed: true });

      // Placed offers for salary calculation
      const placedOffers = await Offer.find({ placementConfirmed: true }).lean();
      const ctcs = placedOffers.map(o => o.ctcLpa).filter(c => typeof c === 'number' && c > 0);
      const highestCtcLpa = ctcs.length > 0 ? Math.max(...ctcs) : 0;
      const averageCtcLpa = ctcs.length > 0 ? Number((ctcs.reduce((a, b) => a + b, 0) / ctcs.length).toFixed(2)) : 0;

      const placementPercentage = totalStudents > 0
        ? Number(((placedStudents / totalStudents) * 100).toFixed(1))
        : 0;

      return successResponse(res, {
        totalStudents,
        seekingPlacementCount: seekingStudents,
        uniquePlacedStudentsCount: placedStudents,
        placementPercentage,
        activeDrivesCount,
        totalApplications,
        shortlistedCount,
        interviewsCount,
        totalOffersIssued,
        totalOffersAccepted,
        confirmedPlacements,
        highestCtcLpa,
        averageCtcLpa
      });
    } catch (err) {
      next(err);
    }
  }

  static async getAuditLogs(req, res, next) {
    try {
      const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
      return successResponse(res, logs);
    } catch (err) {
      next(err);
    }
  }
}
