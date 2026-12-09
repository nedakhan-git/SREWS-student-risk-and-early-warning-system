"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const mongoose_1 = __importDefault(require("mongoose"));
const express_validator_1 = require("express-validator");
const User_1 = __importDefault(require("../models/User"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const memoryStore_1 = require("../store/memoryStore");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || 'srews_dev_secret_change_in_prod_2024';
// POST /api/auth/login
router.post('/login', [
    (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
    (0, express_validator_1.body)('password').notEmpty(),
], async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ success: false, errors: errors.array() });
        return;
    }
    const { email, password } = req.body;
    try {
        if (mongoose_1.default.connection.readyState === 1) {
            const user = await User_1.default.findOne({ email, isActive: true });
            if (!user || !(await user.comparePassword(password))) {
                res.status(401).json({ success: false, message: 'Invalid credentials' });
                return;
            }
            user.lastLogin = new Date();
            await user.save();
            const token = jsonwebtoken_1.default.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
            res.json({
                success: true,
                data: {
                    token,
                    user: {
                        _id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        avatar: user.avatar,
                    },
                },
            });
        }
        else {
            // MemoryStore fallback
            const user = memoryStore_1.memoryStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.isActive);
            if (!user) {
                res.status(401).json({ success: false, message: 'Invalid credentials' });
                return;
            }
            const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
            if (!isMatch) {
                res.status(401).json({ success: false, message: 'Invalid credentials' });
                return;
            }
            user.lastLogin = new Date();
            const token = jsonwebtoken_1.default.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
            res.json({
                success: true,
                data: {
                    token,
                    user: {
                        _id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        avatar: user.avatar,
                    },
                },
            });
        }
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
// GET /api/auth/me
router.get('/me', auth_middleware_1.authenticate, async (req, res) => {
    res.json({ success: true, data: req.user });
});
exports.default = router;
//# sourceMappingURL=auth.routes.js.map