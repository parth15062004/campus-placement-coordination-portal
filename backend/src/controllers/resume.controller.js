import { ResumeVersion } from '../models/ResumeVersion.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { PdfService } from '../services/pdf.service.js';
import { StorageService } from '../services/storage.service.js';
import { successResponse, errorResponse } from '../utils/response.js';

async function getStudentIdentityKeys(user) {
  const student = await StudentProfile.findOne({
    $or: [
      { userId: String(user._id) },
      ...(user.legacyId ? [{ userId: user.legacyId }] : []),
      ...(user.studentProfileId ? [{ _id: user.studentProfileId }, { legacyId: user.studentProfileId }] : []),
      ...(user.studentId ? [{ studentId: user.studentId }] : [])
    ]
  }).lean();

  const keys = [
    String(user._id),
    user.legacyId,
    user.studentProfileId,
    user.studentId,
    user.email,
    user.normalizedEmail,
    student ? String(student._id) : null,
    student ? student.studentId : null,
    student ? student.prnNumber : null,
    student ? student.legacyId : null
  ].filter(Boolean).map(String);

  return { student, keys: [...new Set(keys)] };
}

export class ResumeController {
  static async getResumeVersions(req, res, next) {
    try {
      const { keys } = await getStudentIdentityKeys(req.user);
      const list = await ResumeVersion.find({
        studentId: { $in: keys }
      }).sort({ createdAt: -1 }).lean();

      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async createResumeVersion(req, res, next) {
    try {
      const { versionName, selectedProjectIds, targetRole } = req.body;
      const { student } = await getStudentIdentityKeys(req.user);

      if (!student) {
        return errorResponse(res, 'Student profile required to generate resume', 400);
      }

      // Generate PDF buffer using trusted template and profile data
      const pdfBuffer = await PdfService.generateResumePdf(student, selectedProjectIds || []);

      // Save PDF in private storage
      const saved = await StorageService.saveFile('RESUME_PDF', pdfBuffer, 'pdf');

      const studentId = String(student.studentId || student.prnNumber || student._id);
      const version = await ResumeVersion.create({
        studentId,
        versionName: versionName || `ATS Resume (${new Date().toLocaleDateString()})`,
        selectedProjectIds: selectedProjectIds || [],
        portfolioSnapshot: student,
        pdfStorageKey: saved.storageKey,
        targetRole: targetRole || 'Software Development'
      });

      return successResponse(res, version, 'Resume version and PDF generated successfully', 201);
    } catch (err) {
      next(err);
    }
  }

  static async downloadResumePdf(req, res, next) {
    try {
      const { id } = req.params;
      const version = await ResumeVersion.findOne({
        $or: [{ _id: id }, { _id: String(id) }]
      });

      if (!version) {
        return errorResponse(res, 'Resume version not found', 404);
      }

      // Strict ownership check for student role
      if (req.user && req.user.role === 'STUDENT') {
        const { keys } = await getStudentIdentityKeys(req.user);
        if (!keys.includes(String(version.studentId))) {
          return errorResponse(res, 'You do not have permission to access this resume version', 403);
        }
      }

      let buffer = null;
      if (version.pdfStorageKey) {
        buffer = await StorageService.getFile('RESUME_PDF', version.pdfStorageKey);
      }

      // If PDF file does not exist in storage, regenerate it on the fly from snapshot
      if (!buffer) {
        buffer = await PdfService.generateResumePdf(
          version.portfolioSnapshot,
          version.selectedProjectIds || []
        );
        const saved = await StorageService.saveFile('RESUME_PDF', buffer, 'pdf');
        version.pdfStorageKey = saved.storageKey;
        await version.save();
      }

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${version.versionName.replace(/\s+/g, '_')}.pdf"`);
      return res.send(buffer);
    } catch (err) {
      next(err);
    }
  }

  static async deleteResumeVersion(req, res, next) {
    try {
      const { id } = req.params;
      const version = await ResumeVersion.findById(id);
      if (!version) {
        return errorResponse(res, 'Resume version not found', 404);
      }

      // Strict ownership check for student role
      if (req.user && req.user.role === 'STUDENT') {
        const { keys } = await getStudentIdentityKeys(req.user);
        if (!keys.includes(String(version.studentId))) {
          return errorResponse(res, 'You do not have permission to delete this resume version', 403);
        }
      }

      if (version.pdfStorageKey) {
        await StorageService.deleteFile('RESUME_PDF', version.pdfStorageKey);
      }

      await ResumeVersion.findByIdAndDelete(id);
      return successResponse(res, null, 'Resume version deleted');
    } catch (err) {
      next(err);
    }
  }
}
