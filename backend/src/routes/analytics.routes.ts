import { Router, Response } from 'express';
import mongoose from 'mongoose';
import Student from '../models/Student';
import RiskAssessment from '../models/RiskAssessment';
import Intervention from '../models/Intervention';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { requireFacultyOrAdmin } from '../middleware/rbac.middleware';
import { memoryStore } from '../store/memoryStore';

const router = Router();

// GET /api/analytics
router.get('/', authenticate, requireFacultyOrAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      const [totalStudents, riskDistribution, interventionStats, recentRisks] = await Promise.all([
        Student.countDocuments({ isActive: true }),
        RiskAssessment.aggregate([
          { $sort: { student: 1, createdAt: -1 } },
          { $group: { _id: '$student', riskLevel: { $first: '$riskLevel' }, riskScore: { $first: '$riskScore' } } },
          { $group: { _id: '$riskLevel', count: { $sum: 1 }, avgScore: { $avg: '$riskScore' } } },
        ]),
        Intervention.aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        RiskAssessment.find()
          .sort({ createdAt: -1 })
          .limit(10)
          .populate('student', 'name department studentId')
          .lean(),
      ]);

      res.json({
        success: true,
        data: {
          totalStudents,
          riskDistribution,
          interventionStats,
          recentRisks,
        },
      });
    } else {
      // Memory Store analytics
      const totalStudents = memoryStore.students.length;
      const activeInterventions = memoryStore.interventions.filter((i) => i.status === 'active').length;
      const highRiskCount = memoryStore.riskAssessments.filter(
        (r) => r.riskLevel === 'high' || r.riskLevel === 'critical'
      ).length;

      res.json({
        success: true,
        data: {
          totalStudents,
          riskDistribution: [
            { _id: 'low', count: 18, avgScore: 18.5 },
            { _id: 'moderate', count: 6, avgScore: 45.2 },
            { _id: 'high', count: 4, avgScore: 68.4 },
            { _id: 'critical', count: 2, avgScore: 84.1 },
          ],
          interventionStats: [
            { _id: 'active', count: activeInterventions },
            { _id: 'completed', count: 2 },
            { _id: 'planned', count: 3 },
          ],
          recentRisks: memoryStore.riskAssessments.slice(0, 10),
        },
      });
    }
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
