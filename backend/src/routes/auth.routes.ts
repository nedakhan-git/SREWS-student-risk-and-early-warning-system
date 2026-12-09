import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import User from '../models/User';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { memoryStore } from '../store/memoryStore';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'srews_dev_secret_change_in_prod_2024';

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req: AuthRequest, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const { email, password } = req.body;
    try {
      if (mongoose.connection.readyState === 1) {
        const user = await User.findOne({ email, isActive: true });
        if (!user || !(await user.comparePassword(password))) {
          res.status(401).json({ success: false, message: 'Invalid credentials' });
          return;
        }

        user.lastLogin = new Date();
        await user.save();

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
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
      } else {
        // MemoryStore fallback
        const user = memoryStore.users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.isActive
        );
        if (!user) {
          res.status(401).json({ success: false, message: 'Invalid credentials' });
          return;
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
          res.status(401).json({ success: false, message: 'Invalid credentials' });
          return;
        }

        user.lastLogin = new Date();
        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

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
    } catch (error: any) {
      console.error('Login error:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// GET /api/auth/me
router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, data: req.user });
});

export default router;
