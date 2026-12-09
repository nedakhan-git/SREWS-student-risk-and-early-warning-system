"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const Student_1 = __importDefault(require("../models/Student"));
const RiskAssessment_1 = __importDefault(require("../models/RiskAssessment"));
const Intervention_1 = __importDefault(require("../models/Intervention"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const rbac_middleware_1 = require("../middleware/rbac.middleware");
const memoryStore_1 = require("../store/memoryStore");
const router = (0, express_1.Router)();
// GET /api/analytics
router.get('/', auth_middleware_1.authenticate, rbac_middleware_1.requireFacultyOrAdmin, async (req, res) => {
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            const [totalStudents, riskDistribution, interventionStats, recentRisks] = await Promise.all([
                Student_1.default.countDocuments({ isActive: true }),
                RiskAssessment_1.default.aggregate([
                    { $sort: { student: 1, createdAt: -1 } },
                    { $group: { _id: '$student', riskLevel: { $first: '$riskLevel' }, riskScore: { $first: '$riskScore' } } },
                    { $group: { _id: '$riskLevel', count: { $sum: 1 }, avgScore: { $avg: '$riskScore' } } },
                ]),
                Intervention_1.default.aggregate([
                    { $group: { _id: '$status', count: { $sum: 1 } } },
                ]),
                RiskAssessment_1.default.find()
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
        }
        else {
            // Memory Store analytics
            const totalStudents = memoryStore_1.memoryStore.students.length;
            const activeInterventions = memoryStore_1.memoryStore.interventions.filter((i) => i.status === 'active').length;
            const highRiskCount = memoryStore_1.memoryStore.riskAssessments.filter((r) => r.riskLevel === 'high' || r.riskLevel === 'critical').length;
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
                    recentRisks: memoryStore_1.memoryStore.riskAssessments.slice(0, 10),
                },
            });
        }
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=analytics.routes.js.map