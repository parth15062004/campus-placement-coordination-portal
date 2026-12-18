import mongoose from 'mongoose';

const eligibilityEvaluationSchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  driveId: { type: String, required: true, index: true },
  isEligible: { type: Boolean, required: true },
  overallScore: { type: Number, required: true },
  reasons: [{ type: String }],
  evaluatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'eligibility_evaluations'
});

eligibilityEvaluationSchema.index({ studentId: 1, driveId: 1 }, { unique: true });

export const EligibilityEvaluation = mongoose.models.EligibilityEvaluation || mongoose.model('EligibilityEvaluation', eligibilityEvaluationSchema);

