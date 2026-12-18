import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true }, // "COMP", "IT", "ENTC", "MECH"
  name: { type: String, required: true, trim: true }, // "Computer Engineering"
  coordinatorName: { type: String, trim: true },
  coordinatorEmail: { type: String, lowercase: true, trim: true },
  coordinatorPhone: String,
  totalStudentsCount: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true, index: true }
}, {
  timestamps: true,
  collection: 'departments'
});

export const Department = mongoose.models.Department || mongoose.model('Department', departmentSchema);

