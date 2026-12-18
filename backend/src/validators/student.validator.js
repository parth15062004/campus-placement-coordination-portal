import { z } from 'zod';

export const semesterRecordSchema = z.object({
  semester: z.number().int().min(1).max(8),
  academicYear: z.string().optional(),
  sgpa: z.union([z.number().min(0).max(10), z.string(), z.null()]).optional(),
  creditsEarned: z.number().min(1).max(40).default(22),
  liveBacklogs: z.number().int().min(0).default(0),
  closedBacklogs: z.number().int().min(0).default(0)
});

export const updateAcademicsSchema = z.object({
  tenthPercentage: z.coerce.number().min(0).max(100).optional(),
  tenthBoard: z.string().optional(),
  tenthYear: z.coerce.number().optional(),
  twelfthPercentage: z.coerce.number().min(0).max(100).optional(),
  twelfthBoard: z.string().optional(),
  twelfthYear: z.coerce.number().optional(),
  semesters: z.array(semesterRecordSchema).optional()
}).passthrough();

export const updateProfileSchema = z.object({
  personalEmail: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  alternatePhone: z.string().optional(),
  bloodGroup: z.string().optional(),
  currentAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  skills: z.array(z.string()).optional(),
  projects: z.array(z.any()).optional(),
  internships: z.array(z.any()).optional(),
  certifications: z.array(z.any()).optional(),
  codingProfiles: z.array(z.any()).optional(),
  tenthPercentage: z.coerce.number().min(0).max(100).optional(),
  tenthBoard: z.string().optional(),
  tenthYear: z.coerce.number().optional(),
  twelfthPercentage: z.coerce.number().min(0).max(100).optional(),
  twelfthBoard: z.string().optional(),
  twelfthYear: z.coerce.number().optional(),
  semesters: z.array(semesterRecordSchema).optional()
}).passthrough();
