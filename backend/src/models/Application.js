import mongoose from 'mongoose';

const applicationSnapshotSchema = new mongoose.Schema({
  appliedAt: String,
  studentId: String,
  studentName: String,
  department: String,
  cgpa: Number,
  resumeId: String,
  resumeTitle: String,
  skillsSnapshot: [String],
  projectsSummary: String
}, { _id: false });

const stageHistorySchema = new mongoose.Schema({
  stage: { type: String, required: true },
  changedAt: { type: String, required: true },
  changedBy: { type: String, required: true },
  note: String
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  driveId: { type: String, required: true, index: true },
  driveTitle: { type: String, required: true },
  companyId: { type: String, required: true, index: true },
  companyName: { type: String, required: true },
  studentId: { type: String, required: true, index: true },
  studentName: { type: String, required: true },
  studentDepartment: { type: String, required: true },
  studentBatch: { type: Number, required: true },
  studentCgpa: { type: Number, required: true },
  appliedAt: { type: String, default: () => new Date().toISOString() },
  currentStage: {
    type: String,
    enum: [
      'APPLIED',
      'ELIGIBILITY_CONFIRMED',
      'UNDER_REVIEW',
      'ASSESSMENT_SCHEDULED',
      'ASSESSMENT_COMPLETED',
      'SHORTLISTED',
      'NOT_SHORTLISTED',
      'INTERVIEW_SCHEDULED',
      'INTERVIEW_COMPLETED',
      'SELECTED',
      'OFFERED',
      'OFFER_ACCEPTED',
      'OFFER_DECLINED',
      'REJECTED',
      'WAITLISTED',
      'WITHDRAWN'
    ],
    default: 'APPLIED',
    index: true
  },
  currentStageName: { type: String, default: 'Applied & Under Screening' },
  resumeVersionId: { type: String, required: true },
  resumeFileName: { type: String, required: true },
  snapshot: { type: applicationSnapshotSchema, required: true },
  eligibilitySnapshot: {
    isEligible: Boolean,
    overallScore: Number,
    reasons: [String]
  },
  assessmentScore: {
    score: Number,
    maxScore: Number,
    percentage: Number,
    isQualified: Boolean
  },
  stageHistory: [stageHistorySchema]
}, {
  timestamps: true,
  collection: 'applications'
});

applicationSchema.index({ studentId: 1, driveId: 1 }, { unique: true });
applicationSchema.index({ driveId: 1, currentStage: 1 });

export const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);

