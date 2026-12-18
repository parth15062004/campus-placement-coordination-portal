import { z } from 'zod';

export const createDriveSchema = z.object({
  jobTitle: z.string().min(2, 'Job title is required'),
  companyId: z.string().optional(),
  companyName: z.string().optional(),
  description: z.string().optional().default('Campus Placement Drive'),
  jobRoleCategory: z.string().optional().default('Software Engineering'),
  employmentType: z.enum(['FULL_TIME', 'INTERNSHIP_PLUS_FTE', 'SUMMER_INTERNSHIP']).optional().default('FULL_TIME'),
  workLocation: z.string().optional().default('Pune'),
  workMode: z.enum(['IN_OFFICE', 'HYBRID', 'REMOTE']).optional().default('IN_OFFICE'),
  ctcLpa: z.number().positive('CTC must be a positive number'),
  stipendPerMonth: z.number().optional(),
  positionsCount: z.number().int().min(1).optional().default(5),
  requiredSkills: z.array(z.string()).optional().default([]),
  eligibility: z.object({
    minCgpa: z.number().min(0).max(10).optional().default(6.0),
    minTenthPercentage: z.number().min(0).max(100).optional(),
    minTwelfthPercentage: z.number().min(0).max(100).optional(),
    maxActiveBacklogs: z.number().int().min(0).optional().default(0),
    maxHistoricalBacklogs: z.number().int().min(0).optional(),
    allowedDepartments: z.array(z.string()).optional().default([]),
    allowedDegrees: z.array(z.string()).optional().default(['B.Tech']),
    allowedBatches: z.array(z.number()).optional().default([2026])
  }).optional().default({}),
  applicationDeadline: z.string().optional().default(() => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
  driveDate: z.string().optional().default(() => new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'PAUSED', 'CLOSED', 'CANCELLED']).optional()
});

export const updateDriveStatusSchema = z.object({
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'PAUSED', 'CLOSED', 'CANCELLED'])
});
