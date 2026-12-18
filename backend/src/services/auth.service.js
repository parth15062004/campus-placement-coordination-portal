import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { PasswordResetOtp } from '../models/PasswordResetOtp.js';
import { TokenService } from './token.service.js';
import {
  hashPassword,
  verifyPassword,
  hashToken,
  generateRandomToken,
  generateNumericOtp
} from '../utils/password.js';
import { ENV } from '../config/env.js';

export class AuthService {
  static async hashPassword(password) {
    return hashPassword(password);
  }

  static async verifyPassword(plain, hashed) {
    return verifyPassword(plain, hashed);
  }

  /**
   * Registers a new student account and associated student profile.
   */
  static async registerStudent(data) {
    const email = data.email.trim().toLowerCase();
    const existing = await User.findOne({ normalizedEmail: email });
    if (existing) {
      throw new Error('An account with this institutional email already exists');
    }

    const prn = data.studentId || data.prnNumber || `PRN${Date.now()}`;
    const existingPrn = await StudentProfile.findOne({ prnNumber: prn });
    if (existingPrn) {
      throw new Error('A student profile with this PRN already exists');
    }

    const passwordHash = await hashPassword(data.password);

    const user = await User.create({
      name: data.name.trim(),
      email,
      normalizedEmail: email,
      passwordHash,
      role: 'STUDENT',
      accountStatus: 'ACTIVE',
      phone: data.phone || '',
      avatarUrl: data.photoUrl || ''
    });

    const standardSemesters = [
      { semester: 1, academicYear: 'Year 1', sgpa: '', creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 2, academicYear: 'Year 1', sgpa: '', creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 3, academicYear: 'Year 2', sgpa: '', creditsEarned: 24, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 4, academicYear: 'Year 2', sgpa: '', creditsEarned: 24, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 5, academicYear: 'Year 3', sgpa: '', creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 6, academicYear: 'Year 3', sgpa: '', creditsEarned: 22, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 7, academicYear: 'Year 4', sgpa: '', creditsEarned: 20, liveBacklogs: 0, closedBacklogs: 0 },
      { semester: 8, academicYear: 'Year 4', sgpa: '', creditsEarned: 20, liveBacklogs: 0, closedBacklogs: 0 }
    ];

    const profile = await StudentProfile.create({
      userId: String(user._id),
      prnNumber: prn,
      studentId: prn,
      name: data.name.trim(),
      email,
      personalEmail: data.personalEmail || '',
      phone: data.phone || '',
      alternatePhone: data.alternatePhone || '',
      photoUrl: data.photoUrl || '',
      gender: data.gender || 'MALE',
      dateOfBirth: data.dateOfBirth || '2004-05-14',
      bloodGroup: data.bloodGroup || 'B+',
      category: data.category || 'General (Open)',
      nationality: data.nationality || 'Indian',
      currentAddress: data.currentAddress || '',
      permanentAddress: data.permanentAddress || data.currentAddress || '',
      city: data.city || 'Pune',
      state: data.state || 'Maharashtra',
      pincode: data.pincode || '412105',
      emergencyContact: data.emergencyContact || undefined,
      department: data.department || 'Computer Science and Engineering',
      degree: data.degree || 'B.Tech',
      graduationBatch: Number(data.graduationBatch) || 2026,
      cgpa: 0,
      cgpaDisplay: 'Not Available',
      tenthPercentage: Number(data.tenthPercentage) || 0,
      tenthBoard: data.tenthBoard || '',
      twelfthPercentage: Number(data.twelfthPercentage) || 0,
      twelfthBoard: data.twelfthBoard || '',
      activeBacklogs: 0,
      historicalBacklogs: 0,
      semesters: standardSemesters,
      skills: Array.isArray(data.skills) ? data.skills : [],
      projects: [],
      internships: [],
      certifications: [],
      achievements: [],
      codingProfiles: [],
      resumes: [],
      documents: [],
      isDocumentVerified: true,
      placementStatus: 'SEEKING'
    });

    user.studentProfileId = String(profile._id);
    await user.save();

    const accessToken = TokenService.generateAccessToken(user);
    const { rawRefreshToken } = await TokenService.createRefreshSession(user._id);

    return {
      user: this.sanitizeUser(user, profile),
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  /**
   * Authenticates user with credentials and gateway check.
   */
  static async login(portal, identifier, password, userAgent = '', ipAddress = '') {
    const trimmedId = identifier.trim().toLowerCase();
    
    // Find user by normalized email or PRN
    let user = await User.findOne({
      $or: [{ normalizedEmail: trimmedId }, { email: trimmedId }]
    }).select('+passwordHash');

    if (!user) {
      // Check if identifier is student PRN
      const profile = await StudentProfile.findOne({
        $or: [{ prnNumber: identifier.trim() }, { studentId: identifier.trim() }]
      });
      if (profile) {
        user = await User.findById(profile.userId).select('+passwordHash');
      }
    }

    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (user.accountStatus !== 'ACTIVE' || user.isActive === false) {
      throw new Error('This account has been deactivated. Please contact the CRPC placement administration.');
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    // Gateway compatibility verification
    const normalizedRole = this.normalizeRole(user.role);
    if (portal) {
      const p = portal.toLowerCase();
      if (p === 'student' && normalizedRole !== 'STUDENT') {
        throw new Error('Access denied: Please sign in through your designated staff/corporate gateway.');
      }
      if (p === 'crpc' && normalizedRole !== 'CRPC_COORDINATOR' && normalizedRole !== 'DEPARTMENT_COORDINATOR') {
        throw new Error('Access denied: This gateway is reserved for CRPC and Departmental Coordinators.');
      }
      if (p === 'company' && normalizedRole !== 'COMPANY_RECRUITER') {
        throw new Error('Access denied: This gateway is reserved for corporate recruiting partners.');
      }
    }

    user.lastLoginAt = new Date();
    await user.save();

    const profile = normalizedRole === 'STUDENT' ? await StudentProfile.findOne({
      $or: [
        { userId: String(user._id) },
        ...(user.legacyId ? [{ userId: user.legacyId }] : []),
        ...(user.studentProfileId ? [{ _id: user.studentProfileId }, { legacyId: user.studentProfileId }] : [])
      ]
    }) : null;

    const accessToken = TokenService.generateAccessToken(user);
    const { rawRefreshToken } = await TokenService.createRefreshSession(user._id, userAgent, ipAddress);

    return {
      user: this.sanitizeUser(user, profile),
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  /**
   * Handles refresh token rotation on session restore or token renewal.
   */
  static async refreshSession(rawRefreshToken, userAgent = '', ipAddress = '') {
    if (!rawRefreshToken) {
      throw new Error('No refresh token provided');
    }

    const rotated = await TokenService.rotateRefreshSession(rawRefreshToken, userAgent, ipAddress);
    if (!rotated) {
      throw new Error('Invalid or expired refresh session');
    }

    const user = await User.findById(rotated.userId);
    if (!user || user.accountStatus !== 'ACTIVE') {
      throw new Error('User account is inactive');
    }

    const normalizedRole = this.normalizeRole(user.role);
    const profile = normalizedRole === 'STUDENT' ? await StudentProfile.findOne({
      $or: [
        { userId: String(user._id) },
        ...(user.legacyId ? [{ userId: user.legacyId }] : []),
        ...(user.studentProfileId ? [{ _id: user.studentProfileId }, { legacyId: user.studentProfileId }] : [])
      ]
    }) : null;

    const newAccessToken = TokenService.generateAccessToken(user);

    return {
      user: this.sanitizeUser(user, profile),
      accessToken: newAccessToken,
      refreshToken: rotated.rawRefreshToken
    };
  }

  /**
   * Initiates forgot-password OTP challenge.
   */
  static async forgotPassword(email) {
    const normalized = email.trim().toLowerCase();
    const user = await User.findOne({ normalizedEmail: normalized });

    // Always invalidate previous active OTPs for this email
    await PasswordResetOtp.updateMany(
      { email: normalized, isUsed: false },
      { isUsed: true }
    );

    if (!user) {
      // Return generic success to prevent email enumeration
      return {
        success: true,
        message: 'If this email is registered, password recovery instructions have been prepared.'
      };
    }

    const otp = generateNumericOtp(6);
    const otpHash = hashToken(otp);
    const expiresAt = new Date(Date.now() + ENV.DEMO_OTP_EXPIRY_MINUTES * 60 * 1000);

    await PasswordResetOtp.create({
      email: normalized,
      otpHash,
      expiresAt,
      maxAttempts: ENV.DEMO_OTP_MAX_ATTEMPTS,
      isUsed: false
    });

    const responseData = {
      success: true,
      message: 'Password recovery challenge generated. Valid for 5 minutes.'
    };

    // If local development demo OTP is enabled, provide the OTP with clear demo notice
    if (ENV.DEMO_OTP_ENABLED) {
      responseData.demoOtp = otp;
      responseData.demoNotice = 'Demo OTP — Email Delivery Not Connected';
    }

    return responseData;
  }

  /**
   * Verifies OTP submitted by student.
   */
  static async verifyResetOtp(email, otp) {
    const normalized = email.trim().toLowerCase();
    const challenge = await PasswordResetOtp.findOne({
      email: normalized,
      isUsed: false
    }).sort({ createdAt: -1 });

    if (!challenge) {
      throw new Error('No active password recovery request found or token has expired. Please request a new OTP.');
    }

    if (challenge.expiresAt < new Date()) {
      challenge.isUsed = true;
      await challenge.save();
      throw new Error('Password reset OTP has expired. Please request a new OTP.');
    }

    if (challenge.attemptsCount >= challenge.maxAttempts) {
      challenge.isUsed = true;
      await challenge.save();
      throw new Error('Maximum OTP verification attempts exceeded. Please request a new OTP.');
    }

    challenge.attemptsCount += 1;

    const submittedHash = hashToken(String(otp).trim());
    if (submittedHash !== challenge.otpHash) {
      await challenge.save();
      throw new Error(`Invalid OTP. ${challenge.maxAttempts - challenge.attemptsCount} attempts remaining.`);
    }

    // OTP verified: generate single-use reset authorization token (valid 10 mins)
    const resetToken = generateRandomToken(32);
    challenge.isUsed = true;
    challenge.resetTokenHash = hashToken(resetToken);
    challenge.resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await challenge.save();

    return {
      success: true,
      message: 'OTP verified successfully.',
      resetToken
    };
  }

  /**
   * Resets password using the verified single-use reset token.
   */
  static async resetPassword(email, resetToken, newPassword) {
    const normalized = email.trim().toLowerCase();
    const tokenHash = hashToken(String(resetToken).trim());

    const challenge = await PasswordResetOtp.findOne({
      email: normalized,
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() }
    });

    if (!challenge) {
      throw new Error('Invalid or expired password reset authorization. Please restart recovery.');
    }

    // Invalidate reset token immediately (single-use)
    challenge.resetTokenHash = null;
    await challenge.save();

    const user = await User.findOne({ normalizedEmail: normalized });
    if (!user) {
      throw new Error('User not found.');
    }

    user.passwordHash = await hashPassword(newPassword);
    user.mustChangePassword = false;
    await user.save();

    // Invalidate all existing refresh sessions for security
    await TokenService.revokeAllUserSessions(user._id);

    return {
      success: true,
      message: 'Your password has been reset successfully. Please sign in with your new password.'
    };
  }

  /**
   * Normalizes legacy role names to canonical 4 roles.
   */
  static normalizeRole(role) {
    if (!role) return 'STUDENT';
    const r = String(role).toUpperCase();
    if (r === 'CRPC_SUPER_ADMIN' || r === 'CRPC_OFFICER' || r === 'CRPC_COORDINATOR') {
      return 'CRPC_COORDINATOR';
    }
    if (r === 'DEPT_COORDINATOR' || r === 'DEPARTMENT_COORDINATOR') {
      return 'DEPARTMENT_COORDINATOR';
    }
    if (r === 'COMPANY_INTERVIEWER' || r === 'COMPANY_RECRUITER') {
      return 'COMPANY_RECRUITER';
    }
    return 'STUDENT';
  }

  /**
   * Strips sensitive fields like passwordHash before sending to clients.
   */
  static sanitizeUser(user, profile = null) {
    const doc = user.toObject ? user.toObject() : { ...user };
    delete doc.passwordHash;
    delete doc.__v;

    const canonicalRole = this.normalizeRole(doc.role);
    doc.role = canonicalRole;

    if (profile) {
      const p = profile.toObject ? profile.toObject() : profile;
      doc.studentId = p.studentId || p.prnNumber;
      doc.department = p.department;
      doc.degree = p.degree;
      doc.graduationBatch = p.graduationBatch;
      doc.cgpa = p.cgpa;
      doc.photoUrl = p.photoUrl || doc.avatarUrl;
    }

    return doc;
  }
}
