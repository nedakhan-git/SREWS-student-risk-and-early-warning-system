import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User, { IUser } from '../models/User';
import { memoryStore } from '../store/memoryStore';

export interface AuthRequest extends Request {
  user?: any;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'No token provided' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'srews_dev_secret_change_in_prod_2024') as { id: string };

    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user || !user.isActive) {
        res.status(401).json({ success: false, message: 'User not found or inactive' });
        return;
      }
      req.user = user;
    } else {
      // Memory Store fallback
      const user = memoryStore.users.find((u) => u._id === decoded.id && u.isActive);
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
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
