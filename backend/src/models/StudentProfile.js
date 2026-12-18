import mongoose from 'mongoose';

const semesterSchema = new mongoose.Schema({
  semester: { type: Number, required: true },
  academicYear: { type: String },
  sgpa: { type: mongoose.Schema.Types.Mixed, default: '' },
  creditsEarned: { type: Number, default: 22 },
  liveBacklogs: { type: Number, default: 0 },
  closedBacklogs: { type: Number, default: 0 },
  cumulativeCgpa: { type: mongoose.Schema.Types.Mixed, default: 'Not Available' }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  id: String,
  title: { type: String, required: true },
  technologies: [String],
  description: String,
  liveUrl: String,
  repoUrl: String,
  startDate: String,
  endDate: String
}, { _id: false });

const internshipSchema = new mongoose.Schema({
  id: String,
  company: { type: String, required: true },
  role: { type: String, required: true },
  location: String,
  duration: String,
  description: String,
  certificateDocId: String
}, { _id: false });

const certificationSchema = new mongoose.Schema({
  id: String,
  name: { type: String, required: true },
  issuer: { type: String, required: true },
  issueDate: String,
  credentialId: String,
  verifyUrl: String
}, { _id: false });

const achievementSchema = new mongoose.Schema({
  id: String,
  title: { type: String, required: true },
  organization: String,
  year: Number,
  description: String
}, { _id: false });

const codingProfileSchema = new mongoose.Schema({
  platform: {
    type: String,
    enum: ['LeetCode', 'GitHub', 'Codeforces', 'CodeChef', 'HackerRank'],
    required: true
  },
  username: { type: String, required: true },
  profileUrl: { type: String, required: true },
  solvedCount: Number,
  rating: mongoose.Schema.Types.Mixed,
  isVerifiedCrpc: { type: Boolean, default: false }
}, { _id: false });

const resumeItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  uploadedAt: { type: String, default: () => new Date().toISOString() },
  isDefault: { type: Boolean, default: false },
  targetRole: String
}, { _id: false });

const documentItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['RESUME', 'MARKSHEET', 'CERTIFICATE', 'ID_PROOF', 'OTHER'],
    required: true
  },
  fileName: { type: String, required: true },
  fileSizeKb: { type: Number, required: true },
  uploadedAt: { type: String, default: () => new Date().toISOString() },
  verificationStatus: {
    type: String,
    enum: ['VERIFIED', 'PENDING', 'REJECTED', 'ACTION_REQUIRED'],
    default: 'PENDING'
  },
  verificationComment: String,
  verifiedBy: String,
  verifiedAt: String
}, { _id: false });

const studentProfileSchema = new mongoose.Schema({
  legacyId: { type: String, sparse: true, index: true },
  userId: { type: String, required: true, unique: true, index: true },
  prnNumber: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  studentId: { type: String, index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  personalEmail: { type: String, lowercase: true, trim: true },
  phone: { type: String, trim: true, default: '' },
  alternatePhone: String,
  photoUrl: String,
  photoStorageKey: String,
  gender: { type: String, default: 'MALE', enum: ['MALE', 'FEMALE', 'OTHER'] },
  dateOfBirth: { type: String, default: '2004-05-14' },
  bloodGroup: String,
  category: { type: String, default: 'General' },
  nationality: { type: String, default: 'Indian' },
  currentAddress: String,
  permanentAddress: String,
  city: String,
  state: String,
  pincode: String,
  department: { type: String, required: true, index: true },
  degree: { type: String, required: true, default: 'B.Tech' },
  graduationBatch: { type: Number, required: true, index: true },
  cgpa: { type: Number, default: 0, min: 0, max: 10, index: true },
  cgpaDisplay: { type: String, default: 'Not Available' },
  tenthPercentage: { type: Number, default: 0, min: 0, max: 100 },
  tenthBoard: { type: String, default: '' },
  tenthYear: { type: Number, default: 2020 },
  twelfthPercentage: { type: Number, default: 0, min: 0, max: 100 },
  twelfthBoard: { type: String, default: '' },
  twelfthYear: { type: Number, default: 2022 },
  activeBacklogs: { type: Number, default: 0, min: 0 },
  historicalBacklogs: { type: Number, default: 0, min: 0 },
  emergencyContact: {
    name: String,
    relation: String,
    phone: String
  },
  semesters: [semesterSchema],
  skills: [{ type: String, trim: true }],
  projects: [projectSchema],
  internships: [internshipSchema],
  certifications: [certificationSchema],
  achievements: [achievementSchema],
  codingProfiles: [codingProfileSchema],
  resumes: [resumeItemSchema],
  documents: [documentItemSchema],
  isDocumentVerified: { type: Boolean, default: true, index: true },
  placementStatus: {
    type: String,
    enum: ['SEEKING', 'PLACED', 'RESTRICTED', 'OPTED_OUT'],
    default: 'SEEKING',
    index: true
  },
  placementRestriction: {
    active: { type: Boolean, default: false },
    reason: String,
    imposedBy: String,
    imposedDate: String
  },
  preferences: {
    preferredRoles: [String],
    preferredLocations: [String],
    expectedCtcMin: { type: Number, default: 0 }
  },
  visibilitySettings: {
    visibleToAllRecruiters: { type: Boolean, default: true },
    showPhoneToRecruiters: { type: Boolean, default: true },
    showAcademicPercentages: { type: Boolean, default: true }
  },
  bookmarkedDriveIds: [String]
}, {
  timestamps: true,
  collection: 'student_profiles'
});

studentProfileSchema.index({ department: 1, graduationBatch: 1 });
studentProfileSchema.index({ placementStatus: 1, cgpa: -1 });

export const StudentProfile = mongoose.models.StudentProfile || mongoose.model('StudentProfile', studentProfileSchema);
