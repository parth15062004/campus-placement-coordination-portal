import { Company } from '../models/Company.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class CompanyController {
  static async getCompanies(req, res, next) {
    try {
      const companies = await Company.find().sort({ name: 1 }).lean();
      return successResponse(res, companies);
    } catch (err) {
      next(err);
    }
  }

  static async getCompanyById(req, res, next) {
    try {
      const { id } = req.params;
      const comp = await Company.findOne({ $or: [{ _id: id }, { legacyId: id }] }).lean();
      if (!comp) {
        return errorResponse(res, 'Company not found', 404);
      }
      return successResponse(res, comp);
    } catch (err) {
      next(err);
    }
  }

  static async createCompany(req, res, next) {
    try {
      const comp = await Company.create({
        ...req.body,
        registrationDate: new Date().toISOString().slice(0, 10),
        verificationStatus: 'PENDING'
      });
      return successResponse(res, comp, 'Company registration submitted and pending CRPC verification', 201);
    } catch (err) {
      next(err);
    }
  }

  static async updateCompany(req, res, next) {
    try {
      const { id } = req.params;
      const comp = await Company.findOneAndUpdate(
        { $or: [{ _id: id }, { legacyId: id }] },
        req.body,
        { new: true }
      );
      if (!comp) {
        return errorResponse(res, 'Company not found', 404);
      }
      return successResponse(res, comp, 'Company details updated');
    } catch (err) {
      next(err);
    }
  }

  static async updateCompanyStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, reason } = req.body;
      const comp = await Company.findOne({ $or: [{ _id: id }, { legacyId: id }] });
      if (!comp) {
        return errorResponse(res, 'Company not found', 404);
      }

      comp.verificationStatus = status;
      if (status === 'REJECTED') comp.rejectionReason = reason || '';
      if (status === 'SUSPENDED') comp.suspensionReason = reason || '';
      await comp.save();

      return successResponse(res, comp, `Company status updated to ${status}`);
    } catch (err) {
      next(err);
    }
  }
}
