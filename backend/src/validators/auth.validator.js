import { z } from 'zod';

export const registerStudentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid institutional email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  studentId: z.string().optional(),
  prnNumber: z.string().optional(),
  department: z.string().optional(),
  degree: z.string().default('B.Tech'),
  graduationBatch: z.coerce.number().default(2026),
  phone: z.string().optional(),
  alternatePhone: z.string().optional(),
  personalEmail: z.string().email().optional().or(z.literal('')),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  bloodGroup: z.string().optional(),
  category: z.string().optional(),
  nationality: z.string().optional(),
  currentAddress: z.string().optional(),
  permanentAddress: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  photoUrl: z.string().optional(),
  emergencyContact: z.any().optional()
}).passthrough();

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or PRN is required'),
  password: z.string().min(1, 'Password is required'),
  portal: z.string().optional()
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email address is required')
});

export const verifyOtpSchema = z.object({
  email: z.string().email('Valid email address is required'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits')
});

export const resetPasswordSchema = z.object({
  email: z.string().email('Valid email address is required'),
  resetToken: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters')
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters')
});
