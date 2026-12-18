import mongoose from 'mongoose';

const recruitmentStageSchema = new mongoose.Schema({
  id: { type: String, required: true },
  order: { type: Number, required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['ONLINE_TEST', 'CODING_TEST', 'TECHNICAL_INTERVIEW', 'HR_INTERVIEW', 'GROUP_DISCUSSION', 'DOCUMENT_VERIFICATION'],
    required: true
  },
  description: String
}, { _id: false });

const placementDriveSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  companyId: { type: String, default: 'comp_01', index: true },
  companyName: { type: String, default: 'Corporate Partner' },
  jobTitle: { type: String, required: true },
  description: { type: String, default: 'Campus Placement Drive' },
  jobRoleCategory: { type: String, default: 'Software Engineering' },
  employmentType: {
    type: String,
    enum: ['FULL_TIME', 'INTERNSHIP_PLUS_FTE', 'SUMMER_INTERNSHIP'],
    default: 'FULL_TIME'
  },
  workLocation: { type: String, default: 'Pune' },
  workMode: {
    type: String,
    enum: ['IN_OFFICE', 'HYBRID', 'REMOTE'],
    default: 'IN_OFFICE'
  },
  ctcLpa: { type: Number, required: true, index: true },
  stipendPerMonth: Number,
  positionsCount: { type: Number, default: 5, min: 1 },
  requiredSkills: [{ type: String }],
  eligibility: {
    minCgpa: { type: Number, default: 6.0 },
    minTenthPercentage: Number,
    minTwelfthPercentage: Number,
    maxActiveBacklogs: { type: Number, default: 0 },
    maxHistoricalBacklogs: Number,
    allowedDepartments: [{ type: String }],
    allowedDegrees: [{ type: String }],
    allowedBatches: [{ type: Number }],
    requireVerifiedDocuments: { type: Boolean, default: true }
  },
  stages: [recruitmentStageSchema],
  applicationDeadline: { type: String, default: () => new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0], index: true },
  driveDate: { type: String, default: () => new Date(Date.now() + 45*24*60*60*1000).toISOString().split('T')[0] },
  status: {
    type: String,
    enum: ['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'PAUSED', 'CLOSED', 'CANCELLED'],
    default: 'DRAFT',
    index: true
  },
  linkedAssessmentId: String
}, {
  timestamps: true,
  collection: 'placement_drives'
});

placementDriveSchema.index({ status: 1, applicationDeadline: 1 });
placementDriveSchema.index({ status: 1, ctcLpa: -1 });

export const PlacementDrive = mongoose.models.PlacementDrive || mongoose.model('PlacementDrive', placementDriveSchema);

