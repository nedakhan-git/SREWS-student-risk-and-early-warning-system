import { Router, Response } from 'express';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import Intervention from '../models/Intervention';
import Student from '../models/Student';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { requireFacultyOrAdmin } from '../middleware/rbac.middleware';
import { memoryStore } from '../store/memoryStore';

const router = Router();

// GET /api/interventions
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, studentId, page = 1, limit = 20 } = req.query;

    if (mongoose.connection.readyState === 1) {
      const filter: Record<string, unknown> = {};
      if (req.user!.role === 'faculty') filter.assignedBy = req.user!._id;
      if (req.user!.role === 'student') {
        const studentDoc = await Student.findOne({ userId: req.user!._id });
        if (studentDoc) filter.student = studentDoc._id;
      }
      if (status) filter.status = status;
      // A student is always constrained to their own profile; only staff may filter by student ID.
      if (studentId && req.user!.role !== 'student') filter.student = studentId;

      const skip = (Number(page) - 1) * Number(limit);
      const [interventions, total] = await Promise.all([
        Intervention.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(Number(limit))
          .populate('student', 'name studentId department')
          .populate('assignedBy', 'name email'),
        Intervention.countDocuments(filter),
      ]);

      res.json({ success: true, data: interventions, pagination: { page: Number(page), limit: Number(limit), total } });
    } else {
      // Memory Store fallback
      let list = [...memoryStore.interventions];

      if (req.user!.role === 'student') {
        const myStudent = memoryStore.students.find((s) => s.userId === req.user!._id);
        if (myStudent) list = list.filter((i) => i.student === myStudent._id);
      }
      if (status) {
        list = list.filter((i) => i.status === status);
      }
      if (studentId && req.user!.role !== 'student') {
        list = list.filter((i) => i.student === studentId);
      }

      const populated = list.map((inv) => {
        const student = memoryStore.students.find((s) => s._id === inv.student);
        const assignedBy = memoryStore.users.find((u) => u._id === inv.assignedBy);
        return {
          ...inv,
          student: student ? { _id: student._id, name: student.name, studentId: student.studentId, department: student.department } : undefined,
          assignedBy: assignedBy ? { _id: assignedBy._id, name: assignedBy.name, email: assignedBy.email } : undefined,
        };
      });

      res.json({
        success: true,
        data: populated,
        pagination: { page: Number(page), limit: Number(limit), total: populated.length },
      });
    }
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/interventions
router.post(
  '/',
  authenticate,
  requireFacultyOrAdmin,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { student: studentId, type, title, description, startDate } = req.body;

      if (mongoose.connection.readyState === 1) {
        const intervention = await Intervention.create({
          ...req.body,
          assignedBy: req.user!._id,
        });
        res.status(201).json({ success: true, data: intervention });
      } else {
        // MemoryStore
        const newInv: any = {
          _id: `inv_${Date.now()}`,
          student: studentId,
          assignedBy: req.user!._id,
          type,
          title,
          description,
          status: 'active',
          startDate: new Date(startDate || Date.now()),
          riskLevelAtCreation: 'high',
          outcome: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        memoryStore.interventions.unshift(newInv);

        // Add Notification
        const studentDoc = memoryStore.students.find((s) => s._id === studentId);
        if (studentDoc) {
          memoryStore.notifications.unshift({
            _id: `notif_${Date.now()}`,
            recipient: studentDoc.userId,
            recipientRole: 'student',
            student: studentDoc._id,
            type: 'intervention_assigned',
            severity: 'info',
            title: 'Support Plan Assigned',
            message: `A new support plan has been assigned to you: "${title}". Your faculty is here to help.`,
            actionLabel: 'View Support Plan',
            actionUrl: `/interventions`,
            isRead: false,
            createdAt: new Date(),
          });
        }

        res.status(201).json({ success: true, data: newInv });
      }
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// PATCH /api/interventions/:id
router.patch(
  '/:id',
  authenticate,
  requireFacultyOrAdmin,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (mongoose.connection.readyState === 1) {
        const intervention = await Intervention.findByIdAndUpdate(
          req.params.id,
          { $set: req.body },
          { new: true }
        );
        res.json({ success: true, data: intervention });
      } else {
        const inv = memoryStore.interventions.find((i) => i._id === req.params.id);
        if (!inv) {
          res.status(404).json({ success: false, message: 'Intervention not found' });
          return;
        }
        Object.assign(inv, req.body, { updatedAt: new Date() });
        res.json({ success: true, data: inv });
      }
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

export default router;
