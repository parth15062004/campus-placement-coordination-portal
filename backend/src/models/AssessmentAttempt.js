import mongoose from 'mongoose';

const assessmentAttemptSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  assessmentId: { type: String, required: true, index: true },
  studentId: { type: String, required: true, index: true },
  studentName: { type: String, required: true },
  startedAt: { type: String, required: true },
  submittedAt: { type: String, required: true },
  userAnswers: { type: Map, of: String, default: {} },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  percentage: { type: Number, required: true },
  isQualified: { type: Boolean, required: true }
}, {
  timestamps: true,
  collection: 'assessment_attempts'
});

assessmentAttemptSchema.index({ assessmentId: 1, studentId: 1 });

export const AssessmentAttempt = mongoose.models.AssessmentAttempt || mongoose.model('AssessmentAttempt', assessmentAttemptSchema);

