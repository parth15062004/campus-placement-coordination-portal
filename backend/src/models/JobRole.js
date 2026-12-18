import mongoose from 'mongoose';

const jobRoleSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: String
}, {
  timestamps: true,
  collection: 'job_roles'
});

export const JobRole = mongoose.models.JobRole || mongoose.model('JobRole', jobRoleSchema);

