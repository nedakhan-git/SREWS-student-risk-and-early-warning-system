"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const mongoose_1 = __importDefault(require("mongoose"));
const User_1 = __importDefault(require("../models/User"));
const memoryStore_1 = require("../store/memoryStore");
const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        res.status(401).json({ success: false, message: 'No token provided' });
        return;
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'srews_dev_secret_change_in_prod_2024');
        if (mongoose_1.default.connection.readyState === 1) {
            const user = await User_1.default.findById(decoded.id).select('-password');
            if (!user || !user.isActive) {
                res.status(401).json({ success: false, message: 'User not found or inactive' });
                return;
            }
            req.user = user;
        }
        else {
            // Memory Store fallback
            const user = memoryStore_1.memoryStore.users.find((u) => u._id === decoded.id && u.isActive);
            if (!user) {
                res.status(401).json({ success: false, message: 'User not found or inactive' });
                return;
            }
            req.user = {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
            };
        }
        next();
    }
    catch {
        res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
};
exports.authenticate = authenticate;
//# sourceMappingURL=auth.middleware.js.map