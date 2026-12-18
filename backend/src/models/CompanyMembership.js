import mongoose from 'mongoose';

const companyMembershipSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  memberRole: {
    type: String,
    enum: ['RECRUITER', 'INTERVIEWER', 'HIRING_MANAGER'],
    default: 'RECRUITER'
  },
  isActive: { type: Boolean, default: true },
  joinedAt: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'company_memberships'
});

companyMembershipSchema.index({ companyId: 1, userId: 1 }, { unique: true });

export const CompanyMembership = mongoose.models.CompanyMembership || mongoose.model('CompanyMembership', companyMembershipSchema);

