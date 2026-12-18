import mongoose from 'mongoose';

const questionSubSchema = new mongoose.Schema({
  id: { type: String, required: true },
  questionText: { type: String, required: true },
  options: [{
    key: { type: String, required: true },
    text: { type: String, required: true }
  }],
  correctOption: { type: String, required: true },
  marks: { type: Number, required: true },
  negativeMarks: { type: Number, default: 0 },
  topic: { type: String, required: true },
  explanation: String
}, { _id: false });

const assessmentSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  title: { type: String, required: true, trim: true },
  isOfficial: { type: Boolean, default: false, index: true },
  linkedDriveId: { type: String, index: true },
  companyName: String,
  topic: { type: String, required: true },
  durationMinutes: { type: Number, required: true },
  passThresholdPercentage: { type: Number, required: true },
  questions: [questionSubSchema],
  instructions: [{ type: String }],
  status: {
    type: String,
    enum: ['ACTIVE', 'ARCHIVED', 'UPCOMING'],
    default: 'ACTIVE',
    index: true
  },
  scheduledStart: String,
  scheduledEnd: String
}, {
  timestamps: true,
  collection: 'assessments'
});

assessmentSchema.index({ isOfficial: 1, status: 1 });

export const Assessment = mongoose.models.Assessment || mongoose.model('Assessment', assessmentSchema);

