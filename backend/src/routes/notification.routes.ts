import { Router, Response } from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { memoryStore } from '../store/memoryStore';

const router = Router();

// GET /api/notifications
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { unread, page = 1, limit = 30 } = req.query;

    if (mongoose.connection.readyState === 1) {
      const filter: Record<string, unknown> = { recipient: req.user!._id };
      if (unread === 'true') filter.isRead = false;

      const skip = (Number(page) - 1) * Number(limit);
      const [notifications, total, unreadCount] = await Promise.all([
        Notification.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(Number(limit))
          .populate('student', 'name studentId'),
        Notification.countDocuments(filter),
        Notification.countDocuments({ recipient: req.user!._id, isRead: false }),
      ]);

      res.json({ success: true, data: notifications, unreadCount, pagination: { page: Number(page), limit: Number(limit), total } });
    } else {
      let list = memoryStore.notifications.filter((n) => n.recipient === req.user!._id);
      if (unread === 'true') list = list.filter((n) => !n.isRead);

      const unreadCount = memoryStore.notifications.filter(
        (n) => n.recipient === req.user!._id && !n.isRead
      ).length;

      const populated = list.map((n) => {
        const st = memoryStore.students.find((s) => s._id === n.student);
        return {
          ...n,
          student: st ? { _id: st._id, name: st.name, studentId: st.studentId } : undefined,
        };
      });

      res.json({
        success: true,
        data: populated,
        unreadCount,
        pagination: { page: Number(page), limit: Number(limit), total: populated.length },
      });
    }
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/notifications/:id/read
router.patch('/:id/read', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, recipient: req.user!._id },
        { isRead: true, readAt: new Date() },
        { new: true }
      );
      res.json({ success: true, data: notification });
    } else {
      const notif = memoryStore.notifications.find(
        (n) => n._id === req.params.id && n.recipient === req.user!._id
      );
      if (notif) {
        notif.isRead = true;
        notif.readAt = new Date();
      }
      res.json({ success: true, data: notif });
    }
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/notifications/read-all
router.patch('/read-all', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Notification.updateMany(
        { recipient: req.user!._id, isRead: false },
        { isRead: true, readAt: new Date() }
      );
    } else {
      memoryStore.notifications
        .filter((n) => n.recipient === req.user!._id)
        .forEach((n) => {
          n.isRead = true;
          n.readAt = new Date();
        });
    }
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
