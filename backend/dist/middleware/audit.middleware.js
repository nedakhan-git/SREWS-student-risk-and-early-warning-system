"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditLog = void 0;
const AuditLog_1 = __importDefault(require("../models/AuditLog"));
const auditLog = (action, resource) => {
    return async (req, res, next) => {
        // Store original json to intercept response
        const originalJson = res.json.bind(res);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        res.json = function (body) {
            if (req.user && res.statusCode < 400) {
                AuditLog_1.default.create({
                    user: req.user._id,
                    userEmail: req.user.email,
                    userRole: req.user.role,
                    action,
                    resource,
                    resourceId: req.params.id || body?.data?._id?.toString(),
                    details: { method: req.method, url: req.originalUrl, body: req.body },
                    ip: req.ip,
                    userAgent: req.get('user-agent'),
                }).catch(console.error);
            }
            return originalJson(body);
        };
        next();
    };
};
exports.auditLog = auditLog;
//# sourceMappingURL=audit.middleware.js.map