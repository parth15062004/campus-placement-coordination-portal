import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.js';
import {
  registerStudentSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema,
  changePasswordSchema
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register/student', validate(registerStudentSchema), AuthController.registerStudent);
router.post('/register', validate(registerStudentSchema), AuthController.registerStudent);
router.post('/login', authLimiter, validate(loginSchema), AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);
router.post('/logout-all', authenticate, AuthController.logoutAll);
router.get('/me', authenticate, AuthController.me);
router.post('/change-password', authenticate, validate(changePasswordSchema), AuthController.changePassword);

// Demo OTP password recovery flow
router.post('/forgot-password', otpLimiter, validate(forgotPasswordSchema), AuthController.forgotPassword);
router.post('/verify-reset-otp', validate(verifyOtpSchema), AuthController.verifyResetOtp);
router.post('/reset-password', validate(resetPasswordSchema), AuthController.resetPassword);

export default router;
