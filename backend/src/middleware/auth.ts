import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractToken } from '../lib/auth.js';

declare global {
  namespace Express {
    interface Request {
      user?: { userId: string; username: string };
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const token = extractToken(req);
  
  if (!token) {
    res.status(401).json({ error: '请先登录' });
    return;
  }

  const payload = verifyToken(token);
  
  if (!payload) {
    res.status(401).json({ error: '登录已过期，请重新登录' });
    return;
  }

  req.user = payload;
  next();
};

export const optionalAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const token = extractToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload) {
      req.user = payload;
    }
  }
  next();
};
