import { Announcement } from '../models/Announcement.js';
import { successResponse } from '../utils/response.js';

export class AnnouncementController {
  static async getAnnouncements(req, res, next) {
    try {
      const list = await Announcement.find({ isArchived: false })
        .sort({ publishedAt: -1 })
        .lean();
      return successResponse(res, list);
    } catch (err) {
      next(err);
    }
  }

  static async createAnnouncement(req, res, next) {
    try {
      const ann = await Announcement.create({
        ...req.body,
        publishedBy: req.user.name,
        publishedAt: new Date().toISOString()
      });
      return successResponse(res, ann, 'Announcement published successfully', 201);
    } catch (err) {
      next(err);
    }
  }
}
