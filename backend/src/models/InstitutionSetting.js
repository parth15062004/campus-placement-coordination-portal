import mongoose from 'mongoose';

const departmentSettingSchema = new mongoose.Schema({
  code: String,
  name: String,
  coordinatorName: String,
  totalStudents: Number
}, { _id: false });

const institutionSettingSchema = new mongoose.Schema({
  institutionName: { type: String, required: true },
  institutionCode: { type: String, required: true, unique: true, index: true },
  currentAcademicYear: { type: String, required: true },
  currentPlacementSeason: { type: String, required: true },
  placementPolicy: {
    singleOfferPolicy: { type: Boolean, default: true },
    superDreamThresholdCtc: { type: Number, default: 18.0 },
    dreamThresholdCtc: { type: Number, default: 10.0 },
    allowMultipleInternships: { type: Boolean, default: true },
    maxDrivesAStudentCanApplyTo: { type: Number, default: 25 }
  },
  departments: [departmentSettingSchema],
  batches: [Number]
}, {
  timestamps: true,
  collection: 'institution_settings'
});

export const InstitutionSetting = mongoose.models.InstitutionSetting || mongoose.model('InstitutionSetting', institutionSettingSchema);

