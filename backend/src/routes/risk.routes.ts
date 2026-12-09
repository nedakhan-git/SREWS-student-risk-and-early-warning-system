import { Router, Response } from 'express';
import axios from 'axios';
import mongoose from 'mongoose';
import Student from '../models/Student';
import RiskAssessment, { IStudentFeatures } from '../models/RiskAssessment';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { requireFacultyOrAdmin } from '../middleware/rbac.middleware';
import { evaluateRiskInEngine } from '../services/ml.fallback';
import { memoryStore } from '../store/memoryStore';

const router = Router();
const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// GET /api/risk/:studentId — latest risk + history
router.get(
  '/:studentId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (mongoose.connection.readyState === 1) {
        const student = await Student.findById(req.params.studentId);
        if (!student) {
          res.status(404).json({ success: false, message: 'Student not found' });
          return;
        }

        const latest = await RiskAssessment.findOne({ student: student._id })
          .sort({ createdAt: -1 })
          .populate('triggeredBy', 'name email')
          .lean();

        const history = await RiskAssessment.find({ student: student._id })
          .sort({ createdAt: -1 })
          .limit(20)
          .select('riskScore riskLevel createdAt modelName')
          .lean();

        res.json({ success: true, data: { latest, history } });
      } else {
        const student = memoryStore.students.find((s) => s._id === req.params.studentId);
        if (!student) {
          res.status(404).json({ success: false, message: 'Student not found' });
          return;
        }

        const studentRisks = memoryStore.riskAssessments
          .filter((r) => r.student === student._id)
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

        const latest = studentRisks[0] || null;
        const history = studentRisks.slice(0, 20);

        res.json({ success: true, data: { latest, history } });
      }
    } catch {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// POST /api/risk/predict — trigger new ML prediction
router.post(
  '/predict',
  authenticate,
  requireFacultyOrAdmin,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { studentId, features } = req.body;

    if (!studentId || !features) {
      res.status(400).json({ success: false, message: 'studentId and features are required' });
      return;
    }

    try {
      // Evaluate ML prediction (FastAPI first, embedded engine fallback)
      let mlResponse;
      try {
        const { data } = await axios.post(`${ML_URL}/predict`, features, { timeout: 2000 });
        mlResponse = data;
      } catch {
        mlResponse = evaluateRiskInEngine(features as IStudentFeatures);
      }

      if (mongoose.connection.readyState === 1) {
        const student = await Student.findById(studentId);
        if (!student) {
          res.status(404).json({ success: false, message: 'Student not found' });
          return;
        }

        const assessment = await RiskAssessment.create({
          student: student._id,
          features: features as IStudentFeatures,
          riskScore: mlResponse.risk_score,
          riskProbability: mlResponse.risk_probability,
          riskLevel: mlResponse.risk_level,
          riskLabel: mlResponse.risk_label,
          contributingFactors: mlResponse.contributing_factors,
          modelName: mlResponse.model_name || 'XGBoost',
          modelVersion: mlResponse.model_version || '1.0',
          triggeredBy: req.user!._id,
        });

        res.status(201).json({ success: true, data: assessment });
      } else {
        const student = memoryStore.students.find((s) => s._id === studentId);
        if (!student) {
          res.status(404).json({ success: false, message: 'Student not found' });
          return;
        }

        const newAssessment: any = {
          _id: `risk_${Date.now()}`,
          student: student._id,
          features: features as IStudentFeatures,
          riskScore: mlResponse.risk_score,
          riskProbability: mlResponse.risk_probability,
          riskLevel: mlResponse.risk_level,
          riskLabel: mlResponse.risk_label,
          contributingFactors: mlResponse.contributing_factors,
          modelName: mlResponse.model_name || 'XGBoost',
          modelVersion: mlResponse.model_version || '1.0',
          triggeredBy: req.user!._id,
          createdAt: new Date(),
        };

        memoryStore.riskAssessments.unshift(newAssessment);

        // If high risk, add notification for faculty
        if (mlResponse.risk_level === 'high' || mlResponse.risk_level === 'critical') {
          memoryStore.notifications.unshift({
            _id: `notif_${Date.now()}`,
            recipient: req.user!._id,
            recipientRole: 'faculty',
            student: student._id,
            type: 'risk_increase',
            severity: 'high_risk',
            title: `High Risk Alert: ${student.name}`,
            message: `${student.name}'s predicted risk is ${mlResponse.risk_score}%. Top factor: ${mlResponse.contributing_factors[0]?.label || 'Academic'}.`,
            actionLabel: 'View Profile',
            actionUrl: `/students/${student._id}`,
            isRead: false,
            createdAt: new Date(),
          });
        }

        res.status(201).json({ success: true, data: newAssessment });
      }
    } catch (err: any) {
      console.error('Risk predict error:', err);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

export default router;
