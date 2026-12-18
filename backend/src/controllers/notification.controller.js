import { Notification } from '../models/Notification.js';
import { successResponse } from '../utils/response.js';

export class NotificationController {
  static async getNotifications(req, res, next) {
    try {
      const user = req.user;
      const role = user.role;
      const studentIdentifier = user.studentProfileId || user.studentId || String(user._id);

      const query = {
        $or: [
          { userId: String(user._id) },
          { userId: studentIdentifier },
          { targetRole: 'ALL' },
          { targetRole: role }
        ]
      };

      const list = await Notification.find(query).sort({ createdAt: -1 }).limit(30).lean();
      const unreadCount = list.filter(n => !n.read).length;

      return successResponse(res, {
        notifications: list,
        unreadCount
      });
    } catch (err) {
      next(err);
    }
  }

  static async markNotificationRead(req, res, next) {
    try {
      const { id } = req.params;
      await Notification.updateOne(
        { $or: [{ _id: id }, { legacyId: id }] },
        { read: true }
      );
      return successResponse(res, null, 'Notification marked as read');
    } catch (err) {
      next(err);
    }
  }

  static async markAllRead(req, res, next) {
    try {
      const user = req.user;
      const studentIdentifier = user.studentProfileId || user.studentId || String(user._id);

      await Notification.updateMany(
        {
          $or: [
            { userId: String(user._id) },
            { userId: studentIdentifier },
            { targetRole: user.role }
          ],
          read: false
        },
        { read: true }
      );

      return successResponse(res, null, 'All notifications marked as read');
    } catch (err) {
      next(err);
    }
  }
}
