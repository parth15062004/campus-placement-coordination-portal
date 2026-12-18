import { PlacementDrive } from '../models/PlacementDrive.js';
import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Offer } from '../models/Offer.js';
import { PlacementRecord } from '../models/PlacementRecord.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { Company } from '../models/Company.js';
import { Notification } from '../models/Notification.js';
import { AuditLog } from '../models/AuditLog.js';
import { buildIdQuery } from '../utils/queryHelper.js';

export class RecruitmentService {
  /**
   * Creates a placement drive (Company Recruiter).
   */
  static async createDrive(driveData, user) {
    let companyId = driveData.companyId || user.companyId;
    let companyName = driveData.companyName;

    if (companyId) {
      const comp = await Company.findOne(buildIdQuery(companyId));
      if (comp) {
        companyName = comp.name;
      }
    }

    const drive = await PlacementDrive.create({
      ...driveData,
      companyId: String(companyId || 'comp_01'),
      companyName: companyName || 'Corporate Partner',
      status: user.role === 'CRPC_COORDINATOR' ? 'PUBLISHED' : (driveData.status || 'PENDING_APPROVAL')
    });

    // Audit log
    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: 'DRIVE_CREATED',
      targetType: 'DRIVE',
      targetName: drive.jobTitle,
      details: `Placement drive created by ${user.name} for ${drive.companyName}`
    });

    // Notify CRPC if pending approval
    if (drive.status === 'PENDING_APPROVAL') {
      await Notification.create({
        targetRole: 'CRPC_COORDINATOR',
        title: 'New Drive Submitted for Approval',
        message: `${drive.companyName} submitted a new drive for ${drive.jobTitle}.`,
        category: 'DRIVE',
        linkUrl: '/crpc/drives'
      });
    }

    return drive;
  }

  /**
   * Publishes or updates status of a drive (CRPC Coordinator).
   */
  static async updateDriveStatus(driveId, status, user) {
    const drive = await PlacementDrive.findOne(buildIdQuery(driveId));
    if (!drive) {
      throw new Error('Placement drive not found');
    }

    const prevStatus = drive.status;
    drive.status = status;
    await drive.save();

    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: 'DRIVE_STATUS_UPDATED',
      targetType: 'DRIVE',
      targetName: drive.jobTitle,
      details: `Drive status changed from ${prevStatus} to ${status} by ${user.name}`
    });

    // Broadcast notification when drive is published
    if (status === 'PUBLISHED') {
      await Notification.create({
        targetRole: 'STUDENT',
        title: 'New Placement Drive Published',
        message: `${drive.companyName} is hiring for ${drive.jobTitle} (₹${drive.ctcLpa} LPA). Applications are now open!`,
        category: 'DRIVE',
        linkUrl: '/student/opportunities'
      });
    }

    return drive;
  }

  /**
   * Student applies for a placement drive.
   */
  static async applyToDrive(driveId, studentUserId, resumeVersionId = 'default') {
    const drive = await PlacementDrive.findOne(buildIdQuery(driveId));
    if (!drive) {
      throw new Error('Placement drive not found');
    }

    if (drive.status !== 'PUBLISHED') {
      throw new Error('Applications are not currently open for this drive');
    }

    if (new Date(drive.applicationDeadline) < new Date()) {
      throw new Error('Application deadline has passed');
    }

    const student = await StudentProfile.findOne(buildIdQuery(studentUserId, ['userId', 'studentId', 'prnNumber']));

    if (!student) {
      throw new Error('Student profile not found. Please complete registration.');
    }

    const possibleStudentIds = [
      student.studentId,
      student.prnNumber,
      String(student._id),
      String(student.userId),
      String(studentUserId)
    ].filter(Boolean);

    const possibleDriveIds = [
      String(drive._id),
      drive.legacyId,
      drive.id
    ].filter(Boolean);

    // Prevent duplicate applications
    const existing = await Application.findOne({
      studentId: { $in: possibleStudentIds },
      driveId: { $in: possibleDriveIds }
    });

    if (existing) {
      throw new Error('You have already submitted an application for this placement drive');
    }

    const studentIdentifier = String(student.prnNumber || student.studentId || student._id);
    const driveIdentifier = String(drive._id);

    // Eligibility check
    const crit = drive.eligibility || {};
    const minCgpa = crit.minCgpa || 0;
    const maxBacklogs = crit.maxActiveBacklogs ?? 0;

    if (student.cgpa < minCgpa) {
      throw new Error(`Your CGPA (${student.cgpa.toFixed(2)}) is below the required cutoff of ${minCgpa.toFixed(2)}`);
    }

    if ((student.activeBacklogs || 0) > maxBacklogs) {
      throw new Error(`You have ${student.activeBacklogs} active backlogs (Maximum allowed: ${maxBacklogs})`);
    }

    const app = await Application.create({
      driveId: driveIdentifier,
      driveTitle: drive.jobTitle,
      companyId: String(drive.companyId),
      companyName: drive.companyName,
      studentId: studentIdentifier,
      studentName: student.name,
      studentDepartment: student.department,
      studentBatch: student.graduationBatch,
      studentCgpa: student.cgpa,
      appliedAt: new Date().toISOString(),
      currentStage: 'APPLIED',
      currentStageName: 'Applied & Under Screening',
      resumeVersionId: resumeVersionId || 'default',
      resumeFileName: `${student.name.replace(/\s+/g, '_')}_Resume.pdf`,
      snapshot: {
        appliedAt: new Date().toISOString(),
        studentId: studentIdentifier,
        studentName: student.name,
        department: student.department,
        cgpa: student.cgpa,
        resumeId: resumeVersionId || 'default',
        resumeTitle: 'Standard ATS Resume',
        skillsSnapshot: student.skills || []
      },
      eligibilitySnapshot: {
        isEligible: true,
        evaluatedAt: new Date().toISOString()
      }
    });

    // Notify company recruiter
    await Notification.create({
      targetRole: 'COMPANY_RECRUITER',
      title: 'New Candidate Applied',
      message: `${student.name} (${student.department}) applied for ${drive.jobTitle}.`,
      category: 'APPLICATION',
      linkUrl: '/company/applications'
    });

    return app;
  }

  /**
   * Updates application stage (Shortlist, Select, Reject, etc.).
   */
  static async updateApplicationStage(appId, stage, note, user) {
    const app = await Application.findOne(buildIdQuery(appId));
    if (!app) {
      throw new Error('Application not found');
    }

    const prevStage = app.currentStage;
    app.currentStage = stage;
    app.currentStageName = stage.replace(/_/g, ' ');
    await app.save();

    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: 'APPLICATION_STAGE_CHANGED',
      targetType: 'APPLICATION',
      targetName: app.studentName,
      details: `${app.studentName}'s application for ${app.driveTitle} moved from ${prevStage} to ${stage} by ${user.name}. Note: ${note || 'None'}`
    });

    // Notify student of stage advance
    await Notification.create({
      userId: app.studentId,
      targetRole: 'STUDENT',
      title: `Application Update: ${app.companyName}`,
      message: `Your application milestone is now ${app.currentStageName}. ${note || ''}`,
      category: 'APPLICATION',
      linkUrl: '/student/applications'
    });

    return app;
  }

  /**
   * Schedules an interview round (CRPC Coordinator).
   */
  static async scheduleInterview(interviewData, user) {
    const inv = await Interview.create({
      ...interviewData,
      status: 'SCHEDULED'
    });

    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: 'INTERVIEW_SCHEDULED',
      targetType: 'INTERVIEW',
      targetName: inv.studentName,
      details: `Interview scheduled for ${inv.studentName} with ${inv.companyName} on ${inv.scheduledTime}`
    });

    // Notify student
    await Notification.create({
      userId: inv.studentId,
      targetRole: 'STUDENT',
      title: `Interview Scheduled: ${inv.companyName}`,
      message: `${inv.roundTitle} has been confirmed for ${inv.scheduledTime}.`,
      category: 'INTERVIEW',
      linkUrl: '/student/interviews'
    });

    return inv;
  }

  /**
   * Company Recruiter issues a formal employment offer.
   */
  static async issueOffer(offerData, user) {
    const offer = await Offer.create({
      ...offerData,
      status: 'ISSUED',
      issuedDate: new Date().toISOString().slice(0, 10),
      placementConfirmationStatus: 'PENDING',
      placementConfirmed: false,
      offerLetterFileName: offerData.offerLetterFileName || `${offerData.companyName}_Offer_${offerData.studentName}.pdf`
    });

    // Advance application status
    if (offerData.applicationId) {
      await Application.updateOne(
        buildIdQuery(offerData.applicationId),
        { currentStage: 'OFFERED', currentStageName: 'Offer Extended' }
      );
    }

    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: 'OFFER_ISSUED',
      targetType: 'OFFER',
      targetName: offer.studentName,
      details: `Offer of ₹${offer.ctcLpa} LPA issued by ${offer.companyName} to ${offer.studentName}`
    });

    // Notify student
    await Notification.create({
      userId: offer.studentId,
      targetRole: 'STUDENT',
      title: `Congratulations! Job Offer Received from ${offer.companyName}`,
      message: `You have received an employment offer for ${offer.jobRole} with CTC ₹${offer.ctcLpa} LPA. Please review and respond before ${offer.acceptanceDeadline}.`,
      category: 'OFFER',
      linkUrl: '/student/offers'
    });

    return offer;
  }

  /**
   * Student responds to an extended offer (ACCEPTED or DECLINED).
   */
  static async respondToOffer(offerId, decision, reason, user) {
    const offer = await Offer.findOne(buildIdQuery(offerId));
    if (!offer) {
      throw new Error('Offer not found');
    }

    // Verify ownership: Students may only respond to offers issued to themselves
    if (user) {
      const canonicalRole = AuthService.normalizeRole(user.role);
      if (canonicalRole === 'STUDENT') {
        const student = await StudentProfile.findOne({
          $or: [
            { userId: String(user._id) },
            { userId: user._id },
            ...(user.studentProfileId ? [{ _id: user.studentProfileId }] : [])
          ]
        });
        const aliases = [
          String(user._id),
          user.studentProfileId,
          user.studentId,
          student?.prnNumber,
          student?.studentId,
          student?._id ? String(student._id) : null
        ].filter(Boolean).map(String);

        if (!aliases.includes(String(offer.studentId))) {
          throw new Error('Access denied: You are not authorized to respond to an offer issued to another student');
        }
      }
    }

    if (offer.status !== 'ISSUED') {
      throw new Error(`This offer has already been marked as ${offer.status}`);
    }

    offer.status = decision;
    offer.decisionDate = new Date().toISOString();
    offer.decisionReason = reason || '';
    await offer.save();

    // Update application stage
    await Application.updateOne(
      buildIdQuery(offer.applicationId),
      { currentStage: decision === 'ACCEPTED' ? 'OFFER_ACCEPTED' : 'OFFER_DECLINED' }
    );

    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: `OFFER_${decision}`,
      targetType: 'OFFER',
      targetName: offer.studentName,
      details: `${offer.studentName} marked offer from ${offer.companyName} as ${decision}`
    });

    // Notify CRPC
    await Notification.create({
      targetRole: 'CRPC_COORDINATOR',
      title: `Offer ${decision}: ${offer.studentName}`,
      message: `${offer.studentName} has ${decision.toLowerCase()} the placement offer from ${offer.companyName}.`,
      category: 'OFFER',
      linkUrl: '/crpc/offers'
    });

    return offer;
  }

  /**
   * CRPC Coordinator officially confirms institutional placement for an accepted offer.
   */
  static async confirmPlacement(offerId, user) {
    const offer = await Offer.findOne(buildIdQuery(offerId));
    if (!offer) {
      throw new Error('Offer not found');
    }

    if (offer.status !== 'ACCEPTED') {
      throw new Error('Placement can only be confirmed after the student has accepted the offer');
    }

    if (offer.placementConfirmed) {
      throw new Error('This placement has already been officially confirmed');
    }

    offer.placementConfirmationStatus = 'CONFIRMED';
    offer.placementConfirmed = true;
    await offer.save();

    // Create or update idempotent PlacementRecord
    await PlacementRecord.findOneAndUpdate(
      { offerId: String(offer._id) },
      {
        studentId: offer.studentId,
        companyId: offer.companyId,
        offerId: String(offer._id),
        academicYear: '2025-2026',
        finalCtcLpa: offer.ctcLpa,
        verifiedByCrpc: true,
        verifiedDate: new Date()
      },
      { upsert: true, new: true }
    );

    // Update student profile status to PLACED
    await StudentProfile.updateOne(
      buildIdQuery(offer.studentId, ['studentId', 'prnNumber']),
      { placementStatus: 'PLACED' }
    );

    await AuditLog.create({
      actorName: user.name,
      actorRole: user.role,
      action: 'PLACEMENT_CONFIRMED',
      targetType: 'OFFER',
      targetName: offer.studentName,
      details: `CRPC Coordinator ${user.name} officially confirmed placement for ${offer.studentName} at ${offer.companyName} (₹${offer.ctcLpa} LPA)`
    });

    // Notify student
    await Notification.create({
      userId: offer.studentId,
      targetRole: 'STUDENT',
      title: 'Institutional Placement Confirmed!',
      message: `Your placement with ${offer.companyName} has been officially confirmed by the CRPC Directorate. Congratulations!`,
      category: 'OFFER',
      linkUrl: '/student/offers'
    });

    return offer;
  }
}
