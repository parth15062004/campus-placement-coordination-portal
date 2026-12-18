import { PlacementDrive } from '../models/PlacementDrive.js';
import { RecruitmentService } from '../services/recruitment.service.js';
import { AuthService } from '../services/auth.service.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { buildIdQuery } from '../utils/queryHelper.js';

export class DriveController {
  static async getDrives(req, res, next) {
    try {
      const role = AuthService.normalizeRole(req.user?.role);
      const query = {};

      if (role === 'STUDENT') {
        query.status = 'PUBLISHED';
      } else if (role === 'COMPANY_RECRUITER') {
        if (req.user.companyId) {
          query.$or = [{ companyId: req.user.companyId }, { companyId: String(req.user.companyId) }];
        }
      }

      const list = await PlacementDrive.find(query).sort({ createdAt: -1 }).lean();
      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async getDriveById(req, res, next) {
    try {
      const { id } = req.params;
      const drive = await PlacementDrive.findOne(buildIdQuery(id)).lean();
      if (!drive) {
        return errorResponse(res, 'Drive not found', 404);
      }
      return successResponse(res, drive);
    } catch (err) {
      next(err);
    }
  }

  static async createDrive(req, res, next) {
    try {
      const drive = await RecruitmentService.createDrive(req.body, req.user);
      return successResponse(res, drive, 'Placement drive created successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateDriveStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const drive = await RecruitmentService.updateDriveStatus(id, status, req.user);
      return successResponse(res, drive, `Drive status changed to ${status}`);
    } catch (err) {
      next(err);
    }
  }

  static async publishDrive(req, res, next) {
    try {
      const { id } = req.params;
      const drive = await RecruitmentService.updateDriveStatus(id, 'PUBLISHED', req.user);
      return successResponse(res, drive, 'Placement drive officially published to campus students');
    } catch (err) {
      next(err);
    }
  }
}
