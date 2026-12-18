import sharp from 'sharp';
import { StudentProfile } from '../models/StudentProfile.js';
import { User } from '../models/User.js';
import { MediaFile } from '../models/MediaFile.js';
import { StorageService } from './storage.service.js';
import {
  calculateCgpa,
  calculateTotalBacklogs,
  initializeProgramSemesters
} from '../utils/academicCalculations.js';

export class StudentService {
  /**
   * Fetches the student profile for a given user ID.
   */
  static async getProfileByUserId(userId) {
    const idStr = String(userId);
    let profile = await StudentProfile.findOne({
      $or: [{ userId: idStr }, { userId }]
    });
    if (!profile) {
      const user = await User.findById(userId);
      if (user) {
        profile = await StudentProfile.findOne({
          $or: [
            { userId: String(user._id) },
            ...(user.legacyId ? [{ userId: user.legacyId }] : []),
            ...(user.studentProfileId ? [{ _id: user.studentProfileId }, { legacyId: user.studentProfileId }] : [])
          ]
        });
      }
    }
    return profile;
  }

  /**
   * Updates allowed profile fields with strict protection on identity fields.
   */
  static async updateProfile(userId, updateData) {
    const profile = await this.getProfileByUserId(userId);
    if (!profile) {
      throw new Error('Student profile not found');
    }

    // Protected fields that students cannot overwrite directly
    const protectedFields = [
      '_id',
      'id',
      'userId',
      'prnNumber',
      'department',
      'degree',
      'graduationBatch',
      'cgpa',
      'activeBacklogs',
      'historicalBacklogs',
      'isDocumentVerified',
      'placementRestriction'
    ];

    // Filter incoming updates to allowed fields only
    for (const [key, val] of Object.entries(updateData)) {
      if (!protectedFields.includes(key)) {
        profile[key] = val;
      }
    }

    // Explicit type coercion and assignment for secondary & higher secondary marks
    if (updateData.tenthPercentage !== undefined) {
      profile.tenthPercentage = Number(updateData.tenthPercentage) || 0;
    }
    if (updateData.tenthBoard !== undefined) {
      profile.tenthBoard = String(updateData.tenthBoard).trim();
    }
    if (updateData.tenthYear !== undefined) {
      profile.tenthYear = Number(updateData.tenthYear) || 2020;
    }
    if (updateData.twelfthPercentage !== undefined) {
      profile.twelfthPercentage = Number(updateData.twelfthPercentage) || 0;
    }
    if (updateData.twelfthBoard !== undefined) {
      profile.twelfthBoard = String(updateData.twelfthBoard).trim();
    }
    if (updateData.twelfthYear !== undefined) {
      profile.twelfthYear = Number(updateData.twelfthYear) || 2022;
    }

    // If semesters are being updated, run authoritative server calculations
    if (updateData.semesters && Array.isArray(updateData.semesters)) {
      this.applyAuthoritativeAcademics(profile, updateData.semesters);
    }

    await profile.save();
    return profile;
  }

  /**
   * Server-authoritative calculation for semester records and cumulative metrics.
   */
  static applyAuthoritativeAcademics(profile, rawSemesters) {
    const initializedSemesters = initializeProgramSemesters(rawSemesters, profile.degree || 'B.Tech');
    const cgpaResult = calculateCgpa(initializedSemesters);
    const backlogsResult = calculateTotalBacklogs(initializedSemesters);

    profile.semesters = initializedSemesters;
    profile.cgpa = cgpaResult.cgpa !== null ? cgpaResult.cgpa : 0;
    profile.cgpaDisplay = cgpaResult.cgpaDisplay;
    profile.activeBacklogs = backlogsResult.live;
    profile.historicalBacklogs = backlogsResult.closed;
  }

  /**
   * Updates academics directly (from My Portfolio -> Academics tab).
   */
  static async updateAcademics(userId, academicData) {
    const profile = await this.getProfileByUserId(userId);
    if (!profile) {
      throw new Error('Student profile not found');
    }

    if (academicData.tenthPercentage !== undefined) {
      profile.tenthPercentage = Number(academicData.tenthPercentage);
    }
    if (academicData.tenthBoard) {
      profile.tenthBoard = academicData.tenthBoard.trim();
    }
    if (academicData.tenthYear) {
      profile.tenthYear = Number(academicData.tenthYear);
    }
    if (academicData.twelfthPercentage !== undefined) {
      profile.twelfthPercentage = Number(academicData.twelfthPercentage);
    }
    if (academicData.twelfthBoard) {
      profile.twelfthBoard = academicData.twelfthBoard.trim();
    }
    if (academicData.twelfthYear) {
      profile.twelfthYear = Number(academicData.twelfthYear);
    }

    if (academicData.semesters && Array.isArray(academicData.semesters)) {
      this.applyAuthoritativeAcademics(profile, academicData.semesters);
    }

    await profile.save();
    return profile;
  }

  /**
   * Processes, validates, optimizes, and stores a student's profile photograph.
   */
  static async uploadProfilePhoto(userId, fileBuffer, originalName = 'photo.jpg') {
    const profile = await this.getProfileByUserId(userId);
    if (!profile) {
      throw new Error('Student profile not found');
    }

    // Process and optimize image with Sharp: 400x400 square cover, WebP, 85% quality
    const processedBuffer = await sharp(fileBuffer)
      .resize(400, 400, { fit: 'cover', position: 'center' })
      .webp({ quality: 85 })
      .toBuffer();

    // Remove old photo if exists
    if (profile.photoStorageKey) {
      await StorageService.deleteFile('PROFILE_PHOTO', profile.photoStorageKey);
      await MediaFile.deleteOne({ storageKey: profile.photoStorageKey });
    }

    // Save to private storage
    const saved = await StorageService.saveFile('PROFILE_PHOTO', processedBuffer, 'webp');

    // Record media file in MongoDB
    await MediaFile.create({
      ownerUserId: String(userId),
      fileType: 'PROFILE_PHOTO',
      storageKey: saved.storageKey,
      originalFilename: originalName,
      mimeType: 'image/webp',
      sizeBytes: saved.sizeBytes,
      isPublic: true
    });

    profile.photoStorageKey = saved.storageKey;
    profile.photoUrl = `/api/students/photo/${saved.storageKey}`;
    await profile.save();

    // Also update User avatarUrl
    await User.updateOne({ _id: userId }, { avatarUrl: profile.photoUrl });

    return {
      photoUrl: profile.photoUrl,
      storageKey: saved.storageKey
    };
  }
}
