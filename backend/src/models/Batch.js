import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema({
  graduationYear: { type: Number, required: true }, // e.g. 2026, 2025
  degree: { type: String, required: true, default: 'B.Tech' },
  isActive: { type: Boolean, default: true, index: true }
}, {
  timestamps: true,
  collection: 'batches'
});

batchSchema.index({ graduationYear: 1, degree: 1 }, { unique: true });

export const Batch = mongoose.models.Batch || mongoose.model('Batch', batchSchema);

