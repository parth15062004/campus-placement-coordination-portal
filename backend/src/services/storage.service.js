import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { STORAGE_PATHS } from '../config/storage.js';

export class StorageService {
  /**
   * Initializes storage directories safely on startup.
   */
  static async init() {
    await fs.mkdir(STORAGE_PATHS.PROFILE_PHOTOS, { recursive: true });
    await fs.mkdir(STORAGE_PATHS.RESUMES, { recursive: true });
  }

  /**
   * Validates and resolves a file path preventing path traversal vulnerabilities.
   */
  static resolveSafePath(baseDir, filename) {
    const safeFilename = path.basename(filename);
    const resolved = path.resolve(baseDir, safeFilename);
    if (!resolved.startsWith(path.resolve(baseDir))) {
      throw new Error('Access denied: Invalid file path');
    }
    return resolved;
  }

  /**
   * Saves a buffer to local private storage.
   */
  static async saveFile(type, buffer, extension = 'bin') {
    await this.init();
    const baseDir = type === 'PROFILE_PHOTO' ? STORAGE_PATHS.PROFILE_PHOTOS : STORAGE_PATHS.RESUMES;
    const key = `${type.toLowerCase()}_${Date.now()}_${crypto.randomBytes(8).toString('hex')}.${extension}`;
    const filePath = this.resolveSafePath(baseDir, key);

    await fs.writeFile(filePath, buffer);

    return {
      storageKey: key,
      sizeBytes: buffer.length
    };
  }

  /**
   * Reads a file buffer from storage.
   */
  static async getFile(type, storageKey) {
    const baseDir = type === 'PROFILE_PHOTO' ? STORAGE_PATHS.PROFILE_PHOTOS : STORAGE_PATHS.RESUMES;
    const filePath = this.resolveSafePath(baseDir, storageKey);

    try {
      return await fs.readFile(filePath);
    } catch (err) {
      if (err.code === 'ENOENT') {
        return null;
      }
      throw err;
    }
  }

  /**
   * Deletes a file from storage safely.
   */
  static async deleteFile(type, storageKey) {
    if (!storageKey) return;
    const baseDir = type === 'PROFILE_PHOTO' ? STORAGE_PATHS.PROFILE_PHOTOS : STORAGE_PATHS.RESUMES;
    try {
      const filePath = this.resolveSafePath(baseDir, storageKey);
      await fs.unlink(filePath);
    } catch (err) {
      // Ignore if file does not exist
      if (err.code !== 'ENOENT') {
        console.warn(`[Storage] Failed to delete file ${storageKey}:`, err.message);
      }
    }
  }
}
