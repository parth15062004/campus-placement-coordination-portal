import { PlacementRecord } from '../models/PlacementRecord.js';
import { Offer } from '../models/Offer.js';
import { RecruitmentService } from '../services/recruitment.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class PlacementController {
  static async getPlacements(req, res, next) {
    try {
      const records = await PlacementRecord.find().sort({ verifiedDate: -1 }).lean();
      return successResponse(res, records);
    } catch (err) {
      next(err);
    }
  }

  static async confirmPlacement(req, res, next) {
    try {
      const { offerId } = req.body;
      const offer = await RecruitmentService.confirmPlacement(offerId, req.user);
      return successResponse(res, offer, 'Placement confirmed and institutional record logged');
    } catch (err) {
      return errorResponse(res, err.message, 400);
    }
  }
}
