"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireFacultyOrAdmin = exports.requireAdmin = exports.requireRoles = void 0;
const requireRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${roles.join(' or ')}`,
            });
            return;
        }
        next();
    };
};
exports.requireRoles = requireRoles;
exports.requireAdmin = (0, exports.requireRoles)('admin');
exports.requireFacultyOrAdmin = (0, exports.requireRoles)('faculty', 'admin');
//# sourceMappingURL=rbac.middleware.js.map