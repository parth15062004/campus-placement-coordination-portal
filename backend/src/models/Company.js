import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  name: { type: String, required: true, unique: true, trim: true },
  website: { type: String, required: true, trim: true },
  industry: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  headquarters: { type: String, required: true },
  registrationDate: { type: String, required: true },
  verificationStatus: {
    type: String,
    enum: ['VERIFIED', 'PENDING', 'REJECTED', 'SUSPENDED'],
    default: 'PENDING',
    index: true
  },
  rejectionReason: String,
  suspensionReason: String,
  primaryContactName: { type: String, required: true },
  primaryContactEmail: { type: String, required: true, lowercase: true, trim: true },
  primaryContactPhone: { type: String, required: true },
  tier: {
    type: String,
    enum: ['TIER_1', 'TIER_2', 'TIER_3'],
    default: 'TIER_2',
    index: true
  },
  activeDriveCount: { type: Number, default: 0 },
  totalHires: { type: Number, default: 0 },
  notes: String
}, {
  timestamps: true,
  collection: 'companies'
});

export const Company = mongoose.models.Company || mongoose.model('Company', companySchema);

