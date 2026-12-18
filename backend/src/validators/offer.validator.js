import { z } from 'zod';

export const issueOfferSchema = z.object({
  applicationId: z.string().min(1, 'Application ID is required'),
  studentId: z.string().min(1, 'Student ID is required'),
  studentName: z.string().min(1, 'Student Name is required'),
  studentDepartment: z.string().optional(),
  companyId: z.string().min(1, 'Company ID is required'),
  companyName: z.string().min(1, 'Company Name is required'),
  driveId: z.string().min(1, 'Drive ID is required'),
  jobRole: z.string().min(1, 'Job Role is required'),
  ctcLpa: z.number().positive('CTC must be positive'),
  baseSalaryLpa: z.number().positive('Base salary must be positive'),
  variableBonusLpa: z.number().optional().default(0),
  joiningBonusLpa: z.number().optional().default(0),
  workLocation: z.string().default('Pune'),
  acceptanceDeadline: z.string(),
  expectedJoiningDate: z.string(),
  offerLetterFileName: z.string().optional()
});

export const respondOfferSchema = z.object({
  decision: z.enum(['ACCEPTED', 'DECLINED']),
  reason: z.string().optional()
});
