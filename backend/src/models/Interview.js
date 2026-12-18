import mongoose from 'mongoose';

const interviewEvaluationSchema = new mongoose.Schema({
  completedAt: String,
  technicalRating: { type: Number, min: 1, max: 5 },
  problemSolvingRating: { type: Number, min: 1, max: 5 },
  communicationRating: { type: Number, min: 1, max: 5 },
  roleFitRating: { type: Number, min: 1, max: 5 },
  overallRating: { type: Number, min: 1, max: 5 },
  detailedFeedback: String,
  recommendation: {
    type: String,
    enum: ['STRONGLY_RECOMMEND', 'RECOMMEND', 'HOLD', 'REJECT']
  },
  attendance: {
    type: String,
    enum: ['PRESENT', 'ABSENT', 'RESCHEDULE_REQUESTED']
  }
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  applicationId: { type: String, required: true, index: true },
  driveId: { type: String, required: true, index: true },
  companyId: { type: String, required: true, index: true },
  companyName: { type: String, required: true },
  studentId: { type: String, required: true, index: true },
  studentName: { type: String, required: true },
  studentDepartment: { type: String, required: true },
  roundType: {
    type: String,
    enum: ['TECHNICAL', 'SYSTEM_DESIGN', 'CODING_DISCUSSION', 'HR_LEADERSHIP', 'MANAGERIAL'],
    required: true
  },
  roundTitle: { type: String, required: true },
  scheduledTime: { type: String, required: true, index: true },
  durationMinutes: { type: Number, default: 45 },
  mode: {
    type: String,
    enum: ['VIRTUAL', 'IN_PERSON'],
    default: 'VIRTUAL'
  },
  meetingUrlOrVenue: { type: String, required: true },
  interviewerId: { type: String, required: true, index: true },
  interviewerName: { type: String, required: true },
  interviewerEmail: { type: String, required: true },
  status: {
    type: String,
    enum: ['SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'],
    default: 'SCHEDULED',
    index: true
  },
  rescheduleReason: String,
  evaluation: interviewEvaluationSchema
}, {
  timestamps: true,
  collection: 'interviews'
});

interviewSchema.index({ interviewerId: 1, status: 1 });
interviewSchema.index({ driveId: 1, status: 1 });

export const Interview = mongoose.models.Interview || mongoose.model('Interview', interviewSchema);

