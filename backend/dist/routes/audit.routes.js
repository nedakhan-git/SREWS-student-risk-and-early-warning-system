"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const AuditLog_1 = __importDefault(require("../models/AuditLog"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const rbac_middleware_1 = require("../middleware/rbac.middleware");
const router = (0, express_1.Router)();
// GET /api/audit-logs
router.get('/', auth_middleware_1.authenticate, rbac_middleware_1.requireAdmin, async (req, res) => {
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            const logs = await AuditLog_1.default.find().sort({ createdAt: -1 }).limit(50);
            res.json({ success: true, data: logs });
        }
        else {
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
    }
    catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
exports.default = router;
//# sourceMappingURL=audit.routes.js.map