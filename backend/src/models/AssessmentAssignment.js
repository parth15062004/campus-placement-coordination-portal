import mongoose from 'mongoose';

const assessmentAssignmentSchema = new mongoose.Schema({
  assessmentId: { type: String, required: true, index: true },
  studentId: { type: String, required: true, index: true },
  driveId: { type: String, index: true },
  assignedAt: { type: Date, default: Date.now },
  completed: { type: Boolean, default: false }
}, {
  timestamps: true,
  collection: 'assessment_assignments'
});

assessmentAssignmentSchema.index({ assessmentId: 1, studentId: 1 }, { unique: true });

export const AssessmentAssignment = mongoose.models.AssessmentAssignment || mongoose.model('AssessmentAssignment', assessmentAssignmentSchema);

