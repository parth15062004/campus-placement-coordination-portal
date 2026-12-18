import mongoose from 'mongoose';

const assessmentQuestionSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  questionText: { type: String, required: true },
  options: [{
    key: { type: String, required: true },
    text: { type: String, required: true }
  }],
  correctOption: { type: String, required: true },
  marks: { type: Number, required: true },
  negativeMarks: { type: Number, default: 0 },
  topic: { type: String, required: true, index: true },
  explanation: String
}, {
  timestamps: true,
  collection: 'assessment_questions'
});

export const AssessmentQuestion = mongoose.models.AssessmentQuestion || mongoose.model('AssessmentQuestion', assessmentQuestionSchema);

