import mongoose from 'mongoose';

const resumeVersionSchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  versionName: { type: String, required: true, trim: true },
  selectedProjectIds: [{ type: String }],
  portfolioSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  templateVersion: { type: String, default: 'ats_v1' },
  pdfStorageKey: { type: String },
  isDefault: { type: Boolean, default: false },
  targetRole: { type: String, default: 'General / Software Engineer' }
}, {
  timestamps: true,
  collection: 'resume_versions'
});

resumeVersionSchema.index({ studentId: 1, createdAt: -1 });

export const ResumeVersion = mongoose.models.ResumeVersion || mongoose.model('ResumeVersion', resumeVersionSchema);
