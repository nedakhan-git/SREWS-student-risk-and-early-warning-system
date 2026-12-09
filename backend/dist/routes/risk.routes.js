"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const axios_1 = __importDefault(require("axios"));
const mongoose_1 = __importDefault(require("mongoose"));
const Student_1 = __importDefault(require("../models/Student"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const rbac_middleware_1 = require("../middleware/rbac.middleware");
const ml_fallback_1 = require("../services/ml.fallback");
const memoryStore_1 = require("../store/memoryStore");
const router = (0, express_1.Router)();
const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';
// GET /api/risk/:studentId — latest risk + history
router.get('/:studentId', auth_middleware_1.authenticate, async (req, res) => {
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            const student = await Student_1.default.findById(req.params.studentId);
            if (!student) {
                res.status(404).json({ success: false, message: 'Student not found' });
                return;
            }
            const latest = await RiskAssessment_1.default.findOne({ student: student._id })
                .sort({ createdAt: -1 })
                .populate('triggeredBy', 'name email')
                .lean();
            const history = await RiskAssessment_1.default.find({ student: student._id })
                .sort({ createdAt: -1 })
                .limit(20)
                .select('riskScore riskLevel createdAt modelName')
                .lean();
            res.json({ success: true, data: { latest, history } });
        }
        else {
            const student = memoryStore_1.memoryStore.students.find((s) => s._id === req.params.studentId);
            if (!student) {
                res.status(404).json({ success: false, message: 'Student not found' });
                return;
            }
            const studentRisks = memoryStore_1.memoryStore.riskAssessments
                .filter((r) => r.student === student._id)
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
            const latest = studentRisks[0] || null;
            const history = studentRisks.slice(0, 20);
            res.json({ success: true, data: { latest, history } });
        }
    }
    catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
// POST /api/risk/predict — trigger new ML prediction
router.post('/predict', auth_middleware_1.authenticate, rbac_middleware_1.requireFacultyOrAdmin, async (req, res) => {
    const { studentId, features } = req.body;
    if (!studentId || !features) {
        res.status(400).json({ success: false, message: 'studentId and features are required' });
        return;
    }
    try {
        // Evaluate ML prediction (FastAPI first, embedded engine fallback)
        let mlResponse;
        try {
            const { data } = await axios_1.default.post(`${ML_URL}/predict`, features, { timeout: 2000 });
            mlResponse = data;
        }
        catch {
            mlResponse = (0, ml_fallback_1.evaluateRiskInEngine)(features);
        }
        if (mongoose_1.default.connection.readyState === 1) {
            const student = await Student_1.default.findById(studentId);
            if (!student) {
                res.status(404).json({ success: false, message: 'Student not found' });
                return;
            }
            const assessment = await RiskAssessment_1.default.create({
                student: student._id,
                features: features,
                riskScore: mlResponse.risk_score,
                riskProbability: mlResponse.risk_probability,
                riskLevel: mlResponse.risk_level,
                riskLabel: mlResponse.risk_label,
                contributingFactors: mlResponse.contributing_factors,
                modelName: mlResponse.model_name || 'XGBoost',
                modelVersion: mlResponse.model_version || '1.0',
                triggeredBy: req.user._id,
            });
            res.status(201).json({ success: true, data: assessment });
        }
        else {
            const student = memoryStore_1.memoryStore.students.find((s) => s._id === studentId);
            if (!student) {
                res.status(404).json({ success: false, message: 'Student not found' });
                return;
            }
            const newAssessment = {
                _id: `risk_${Date.now()}`,
                student: student._id,
                features: features,
                riskScore: mlResponse.risk_score,
                riskProbability: mlResponse.risk_probability,
                riskLevel: mlResponse.risk_level,
                riskLabel: mlResponse.risk_label,
                contributingFactors: mlResponse.contributing_factors,
                modelName: mlResponse.model_name || 'XGBoost',
                modelVersion: mlResponse.model_version || '1.0',
                triggeredBy: req.user._id,
                createdAt: new Date(),
            };
            memoryStore_1.memoryStore.riskAssessments.unshift(newAssessment);
            // If high risk, add notification for faculty
            if (mlResponse.risk_level === 'high' || mlResponse.risk_level === 'critical') {
                memoryStore_1.memoryStore.notifications.unshift({
                    _id: `notif_${Date.now()}`,
                    recipient: req.user._id,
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
    }
    catch (err) {
        console.error('Risk predict error:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=risk.routes.js.map