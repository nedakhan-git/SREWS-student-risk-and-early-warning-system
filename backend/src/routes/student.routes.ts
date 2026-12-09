import { Router, Response } from 'express';
import mongoose from 'mongoose';
import Student from '../models/Student';
import RiskAssessment from '../models/RiskAssessment';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { memoryStore } from '../store/memoryStore';

const router = Router();

// GET /api/students — list
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { search, department, riskLevel, page = 1, limit = 20 } = req.query;

    if (mongoose.connection.readyState === 1) {
      const filter: Record<string, unknown> = { isActive: true };
      if (req.user!.role === 'student') filter.userId = req.user!._id;
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { studentId: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ];
      }
      if (department) filter.department = department;

      const skip = (Number(page) - 1) * Number(limit);
      const students = await Student.find(filter)
        .skip(skip)
        .limit(Number(limit))
        .populate('assignedFaculty', 'name email')
        .populate('userId', 'name email')
        .lean();

      const studentsWithRisk = await Promise.all(
        students.map(async (s) => {
          const latestRisk = await RiskAssessment.findOne({ student: s._id })
            .sort({ createdAt: -1 })
            .select('riskScore riskLevel createdAt')
            .lean();

          if (riskLevel && latestRisk?.riskLevel !== riskLevel) return null;
          const account = s.userId as any;
          return {
            ...s,
            name: account?.name || s.name,
            email: account?.email || s.email,
            latestRisk: latestRisk || null,
          };
        })
      );

      const filtered = studentsWithRisk.filter(Boolean);
      const total = await Student.countDocuments(filter);

      res.json({
        success: true,
        data: filtered,
        pagination: { page: Number(page), limit: Number(limit), total },
      });
    } else {
      // Memory Store fallback
      let list = memoryStore.students.filter((s) => s.isActive);

      if (req.user!.role === 'student') {
        list = list.filter((s) => s.userId === req.user!._id);
      }
      if (search) {
        const q = String(search).toLowerCase();
        list = list.filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.studentId.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)
        );
      }
      if (department) {
        list = list.filter((s) => s.department === department);
      }

      // Attach latest risk
      const withRisk = list.map((s) => {
        const studentRisks = memoryStore.riskAssessments
          .filter((r) => r.student === s._id)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        const latestRisk = studentRisks[0]
          ? {
              riskScore: studentRisks[0].riskScore,
              riskLevel: studentRisks[0].riskLevel,
              createdAt: studentRisks[0].createdAt.toISOString(),
            }
          : undefined;

        const faculty = memoryStore.users.find((u) => u._id === s.assignedFaculty);

        const account = memoryStore.users.find((u) => u._id === s.userId);
        return {
          ...s,
          name: account?.name || s.name,
          email: account?.email || s.email,
          userId: account ? { _id: account._id, name: account.name, email: account.email } : s.userId,
          assignedFaculty: faculty ? { _id: faculty._id, name: faculty.name, email: faculty.email } : undefined,
          latestRisk,
        };
      });

      const filtered = riskLevel
        ? withRisk.filter((s) => s.latestRisk?.riskLevel === riskLevel)
        : withRisk;

      const skip = (Number(page) - 1) * Number(limit);
      const paginated = filtered.slice(skip, skip + Number(limit));

      res.json({
        success: true,
        data: paginated,
        pagination: { page: Number(page), limit: Number(limit), total: filtered.length },
      });
    }
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/students/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      const student = await Student.findById(req.params.id)
        .populate('assignedFaculty', 'name email')
        .populate('userId', 'name email lastLogin')
        .lean();

      if (!student) {
        res.status(404).json({ success: false, message: 'Student not found' });
        return;
      }
      const profileUserId = String((student.userId as any)?._id || student.userId);
      if (req.user!.role === 'student' && profileUserId !== req.user!._id) {
        res.status(403).json({ success: false, message: 'You can only view your own profile' });
        return;
      }

      const latestRisk = await RiskAssessment.findOne({ student: student._id })
        .sort({ createdAt: -1 })
        .lean();

      const riskHistory = await RiskAssessment.find({ student: student._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('riskScore riskLevel createdAt')
        .lean();

      const account = student.userId as any;
      res.json({
        success: true,
        data: {
          ...student,
          name: account?.name || student.name,
          email: account?.email || student.email,
          latestRisk,
          riskHistory,
        },
      });
    } else {
      // Memory Store fallback
      const student = memoryStore.students.find((s) => s._id === req.params.id);
      if (!student) {
        res.status(404).json({ success: false, message: 'Student not found' });
        return;
      }
      if (req.user!.role === 'student' && student.userId !== req.user!._id) {
        res.status(403).json({ success: false, message: 'You can only view your own profile' });
        return;
      }

      const faculty = memoryStore.users.find((u) => u._id === student.assignedFaculty);
      const user = memoryStore.users.find((u) => u._id === student.userId);

      const studentRisks = memoryStore.riskAssessments
        .filter((r) => r.student === student._id)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      const latestRisk = studentRisks[0] || null;
      const riskHistory = studentRisks.slice(0, 10);

      res.json({
        success: true,
        data: {
          ...student,
          name: user?.name || student.name,
          email: user?.email || student.email,
          assignedFaculty: faculty ? { _id: faculty._id, name: faculty.name, email: faculty.email } : undefined,
          userId: user ? { _id: user._id, name: user.name, email: user.email } : undefined,
          latestRisk,
          riskHistory,
        },
      });
    }
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
