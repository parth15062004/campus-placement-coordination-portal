import mongoose from 'mongoose';

const placementRecordSchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  companyId: { type: String, required: true, index: true },
  offerId: { type: String, required: true, unique: true, index: true },
  academicYear: { type: String, required: true, index: true },
  finalCtcLpa: { type: Number, required: true },
  verifiedByCrpc: { type: Boolean, default: true },
  verifiedDate: { type: Date, default: Date.now }
}, {
  timestamps: true,
  collection: 'placement_records'
});

export const PlacementRecord = mongoose.models.PlacementRecord || mongoose.model('PlacementRecord', placementRecordSchema);

