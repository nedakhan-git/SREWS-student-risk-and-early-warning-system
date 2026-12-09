import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import AuditLog from '../models/AuditLog';

export const auditLog = (action: string, resource: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    // Store original json to intercept response
    const originalJson = res.json.bind(res);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    res.json = function (body: any) {
      if (req.user && res.statusCode < 400) {
        AuditLog.create({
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
