import mongoose from 'mongoose';

const interviewEvaluationStandaloneSchema = new mongoose.Schema({
  interviewId: { type: String, required: true, index: true },
  evaluatorId: { type: String, required: true, index: true },
  scores: { type: Map, of: Number, default: {} },
  remarks: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now }
}, {
  timestamps: false,
  collection: 'interview_evaluations'
});

interviewEvaluationStandaloneSchema.index({ interviewId: 1, evaluatorId: 1 });

export const InterviewEvaluation = mongoose.models.InterviewEvaluation || mongoose.model('InterviewEvaluation', interviewEvaluationStandaloneSchema);

