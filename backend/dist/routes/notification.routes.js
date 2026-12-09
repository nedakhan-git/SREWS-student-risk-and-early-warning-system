"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const Notification_1 = __importDefault(require("../models/Notification"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const memoryStore_1 = require("../store/memoryStore");
const router = (0, express_1.Router)();
// GET /api/notifications
router.get('/', auth_middleware_1.authenticate, async (req, res) => {
    try {
        const { unread, page = 1, limit = 30 } = req.query;
        if (mongoose_1.default.connection.readyState === 1) {
            const filter = { recipient: req.user._id };
            if (unread === 'true')
                filter.isRead = false;
            const skip = (Number(page) - 1) * Number(limit);
            const [notifications, total, unreadCount] = await Promise.all([
                Notification_1.default.find(filter)
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(Number(limit))
                    .populate('student', 'name studentId'),
                Notification_1.default.countDocuments(filter),
                Notification_1.default.countDocuments({ recipient: req.user._id, isRead: false }),
            ]);
            res.json({ success: true, data: notifications, unreadCount, pagination: { page: Number(page), limit: Number(limit), total } });
        }
        else {
            let list = memoryStore_1.memoryStore.notifications.filter((n) => n.recipient === req.user._id);
            if (unread === 'true')
                list = list.filter((n) => !n.isRead);
            const unreadCount = memoryStore_1.memoryStore.notifications.filter((n) => n.recipient === req.user._id && !n.isRead).length;
            const populated = list.map((n) => {
                const st = memoryStore_1.memoryStore.students.find((s) => s._id === n.student);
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
// PATCH /api/notifications/:id/read
router.patch('/:id/read', auth_middleware_1.authenticate, async (req, res) => {
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            const notification = await Notification_1.default.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true, readAt: new Date() }, { new: true });
            res.json({ success: true, data: notification });
        }
        else {
            const notif = memoryStore_1.memoryStore.notifications.find((n) => n._id === req.params.id && n.recipient === req.user._id);
            if (notif) {
                notif.isRead = true;
                notif.readAt = new Date();
            }
            res.json({ success: true, data: notif });
        }
    }
    catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
// PATCH /api/notifications/read-all
router.patch('/read-all', auth_middleware_1.authenticate, async (req, res) => {
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            await Notification_1.default.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
        }
        else {
            memoryStore_1.memoryStore.notifications
                .filter((n) => n.recipient === req.user._id)
                .forEach((n) => {
                n.isRead = true;
                n.readAt = new Date();
            });
        }
        res.json({ success: true, message: 'All notifications marked as read' });
    }
    catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=notification.routes.js.map