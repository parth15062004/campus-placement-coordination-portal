import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  applicationId: { type: String, required: true, index: true },
  studentId: { type: String, required: true, index: true },
  studentName: { type: String, required: true },
  studentDepartment: { type: String, required: true },
  companyId: { type: String, required: true, index: true },
  companyName: { type: String, required: true },
  driveId: { type: String, required: true, index: true },
  jobRole: { type: String, required: true },
  ctcLpa: { type: Number, required: true, index: true },
  baseSalaryLpa: { type: Number, required: true },
  variableBonusLpa: { type: Number, default: 0 },
  joiningBonusLpa: { type: Number, default: 0 },
  workLocation: { type: String, required: true },
  issuedDate: { type: String, required: true },
  acceptanceDeadline: { type: String, required: true },
  expectedJoiningDate: { type: String, required: true },
  status: {
    type: String,
    enum: ['DRAFT', 'ISSUED', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'EXPIRED'],
    default: 'ISSUED',
    index: true
  },
  placementConfirmationStatus: {
    type: String,
    enum: ['PENDING', 'CONFIRMED'],
    default: 'PENDING',
    index: true
  },
  placementConfirmed: { type: Boolean, default: false, index: true },
  decisionDate: String,
  decisionReason: String,
  offerLetterFileName: { type: String, required: true }
}, {
  timestamps: true,
  collection: 'offers'
});

offerSchema.index({ studentId: 1, status: 1 });

export const Offer = mongoose.models.Offer || mongoose.model('Offer', offerSchema);
