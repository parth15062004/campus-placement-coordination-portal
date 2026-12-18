import mongoose from 'mongoose';

const institutionSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  affiliatingUniversity: { type: String, default: 'Savitribai Phule Pune University' },
  autonomousStatus: { type: Boolean, default: true },
  address: {
    street: String,
    city: { type: String, default: 'Pune' },
    state: { type: String, default: 'Maharashtra' },
    pincode: { type: String, default: '412105' }
  },
  website: { type: String, default: 'https://mitaoe.ac.in' },
  contactEmail: { type: String, lowercase: true, trim: true },
  contactPhone: String
}, {
  timestamps: true,
  collection: 'institutions'
});

export const Institution = mongoose.models.Institution || mongoose.model('Institution', institutionSchema);

