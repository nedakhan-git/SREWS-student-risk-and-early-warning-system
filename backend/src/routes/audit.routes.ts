import { Router, Response } from 'express';
import mongoose from 'mongoose';
import AuditLog from '../models/AuditLog';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { requireAdmin } from '../middleware/rbac.middleware';
import { memoryStore } from '../store/memoryStore';

const router = Router();

// GET /api/audit-logs
router.get('/', authenticate, requireAdmin, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(50);
      res.json({ success: true, data: logs });
    } else {
      // Memory Store default logs
      const defaultLogs = [
        {
          _id: 'log_1',
          userEmail: 'nedakhannn@gmail.com',
          userRole: 'admin',
          action: 'seed_database',
          resource: 'System',
          ip: '127.0.0.1',
          createdAt: new Date(),
        },
        {
          _id: 'log_2',
          userEmail: 'faculty@srews.edu',
          userRole: 'faculty',
          action: 'predict_risk',
          resource: 'RiskAssessment',
          ip: '127.0.0.1',
          createdAt: new Date(Date.now() - 3600000),
        },
        {
          _id: 'log_3',
          userEmail: 'faculty@srews.edu',
          userRole: 'faculty',
          action: 'create_intervention',
          resource: 'Intervention',
          ip: '127.0.0.1',
          createdAt: new Date(Date.now() - 7200000),
        },
      ];
      res.json({ success: true, data: defaultLogs });
    }
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
