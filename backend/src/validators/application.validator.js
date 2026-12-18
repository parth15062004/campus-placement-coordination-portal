import { z } from 'zod';

export const applyDriveSchema = z.object({
  driveId: z.string().min(1, 'Drive ID is required'),
  resumeVersionId: z.string().optional().default('default')
});

export const updateStageSchema = z.object({
  stage: z.enum([
    'APPLIED',
    'ELIGIBILITY_CONFIRMED',
    'UNDER_REVIEW',
    'ASSESSMENT_SCHEDULED',
    'ASSESSMENT_COMPLETED',
    'SHORTLISTED',
    'NOT_SHORTLISTED',
    'INTERVIEW_SCHEDULED',
    'INTERVIEW_COMPLETED',
    'SELECTED',
    'OFFERED',
    'OFFER_ACCEPTED',
    'OFFER_DECLINED',
    'REJECTED',
    'WAITLISTED',
    'WITHDRAWN'
  ]),
  note: z.string().optional()
});
