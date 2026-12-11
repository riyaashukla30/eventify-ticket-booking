import type { RequestHandler } from 'express';
import { AppError } from '../errors.js';
import type { AuthService } from '../services/authService.js';

/** Allows the request only with a valid "Authorization: Bearer <token>" header. */
export function requireAuth(auth: AuthService): RequestHandler {
  return (req, res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Please log in to continue');
    res.locals.user = auth.verifyToken(token);
    next();
  };
}

/** Use after requireAuth on admin-only routes. */
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.user.role !== 'admin') throw new AppError(403, 'Admin access required');
  next();
};
