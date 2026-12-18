import mongoose from 'mongoose';

const institutionPolicySchema = new mongoose.Schema({
  singleOfferPolicy: { type: Boolean, default: true },
  dreamThresholdCtc: { type: Number, default: 10.0 },
  superDreamThresholdCtc: { type: Number, default: 18.0 },
  allowMultipleInternships: { type: Boolean, default: true },
  maxDrivesAStudentCanApplyTo: { type: Number, default: 25 },
  isActive: { type: Boolean, default: true, index: true }
}, {
  timestamps: true,
  collection: 'institution_policies'
});

export const InstitutionPolicy = mongoose.models.InstitutionPolicy || mongoose.model('InstitutionPolicy', institutionPolicySchema);

