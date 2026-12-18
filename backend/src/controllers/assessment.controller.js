import { AssessmentService } from '../services/assessment.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

export class AssessmentController {
  static async getAssessments(req, res, next) {
    try {
      const list = await AssessmentService.getAssessments(req.user?.role || 'STUDENT');
      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async getAssessmentById(req, res, next) {
    try {
      const { id } = req.params;
      const a = await AssessmentService.getAssessmentById(id, req.user?.role || 'STUDENT');
      return successResponse(res, a);
    } catch (err) {
      next(err);
    }
  }

  static async submitAttempt(req, res, next) {
    try {
      const { id } = req.params;
      const { userAnswers } = req.body;
      const result = await AssessmentService.submitAttempt(id, req.user, userAnswers || {});
      return successResponse(res, result, 'Assessment submitted and scored successfully');
    } catch (err) {
      next(err);
    }
  }

  static async getMyAttempts(req, res, next) {
    try {
      const studentIdentifier = req.user.studentProfileId || req.user.studentId || String(req.user._id);
      const attempts = await AssessmentService.getStudentAttempts(studentIdentifier);
      return successResponse(res, attempts);
    } catch (err) {
      next(err);
    }
  }
}
