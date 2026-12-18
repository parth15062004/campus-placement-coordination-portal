import mongoose from 'mongoose';

const userRoleAssignmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: {
    type: String,
    required: true,
    enum: [
      'STUDENT',
      'CRPC_SUPER_ADMIN',
      'CRPC_OFFICER',
      'DEPT_COORDINATOR',
      'COMPANY_RECRUITER',
      'COMPANY_INTERVIEWER'
    ]
  },
  scope: {
    department: String,
    batch: Number,
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' }
  },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'user_role_assignments'
});

userRoleAssignmentSchema.index({ userId: 1, role: 1 });

export const UserRoleAssignment = mongoose.models.UserRoleAssignment || mongoose.model('UserRoleAssignment', userRoleAssignmentSchema);

