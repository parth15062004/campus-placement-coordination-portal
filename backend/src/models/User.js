import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  normalizedEmail: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: {
    type: String,
    required: true,
    enum: [
      'STUDENT',
      'CRPC_COORDINATOR',
      'DEPARTMENT_COORDINATOR',
      'COMPANY_RECRUITER',
      // Legacy backward-compatibility aliases
      'CRPC_SUPER_ADMIN',
      'CRPC_OFFICER',
      'DEPT_COORDINATOR',
      'COMPANY_INTERVIEWER'
    ],
    index: true
  },
  accountStatus: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED'],
    default: 'ACTIVE',
    index: true
  },
  isActive: { type: Boolean, default: true, index: true },
  departmentId: { type: String, index: true },
  departmentCode: { type: String, uppercase: true, trim: true },
  companyId: { type: String, index: true },
  studentProfileId: { type: String, index: true },
  designation: { type: String, trim: true },
  phone: { type: String, trim: true },
  avatarUrl: { type: String },
  mustChangePassword: { type: Boolean, default: false },
  lastLoginAt: { type: Date }
}, {
  timestamps: true,
  collection: 'users'
});

// Normalized email pre-save hook
userSchema.pre('validate', function(next) {
  if (this.email) {
    this.normalizedEmail = this.email.trim().toLowerCase();
  }
  next();
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
