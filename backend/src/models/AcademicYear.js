import mongoose from 'mongoose';

const academicYearSchema = new mongoose.Schema({
  yearString: { type: String, required: true, unique: true, trim: true }, // e.g. "2025-2026"
  seasonName: { type: String, required: true, trim: true }, // e.g. "2025-2026 - Phase 1"
  isActive: { type: Boolean, default: false, index: true },
  startDate: Date,
  endDate: Date
}, {
  timestamps: true,
  collection: 'academic_years'
});

export const AcademicYear = mongoose.models.AcademicYear || mongoose.model('AcademicYear', academicYearSchema);

