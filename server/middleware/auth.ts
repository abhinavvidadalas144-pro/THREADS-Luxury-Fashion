import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.ts';
import { getDb } from '../db/database.ts';

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'admin';
  emailVerified: boolean;
  createdAt: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      sessionId?: string;
      csrfToken?: string;
    }
  }
}

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again shortly.' },
});

export function createSession(res: Response, userId: number): { sessionId: string; csrfToken: string } {
  const db = getDb();
  const sessionId = crypto.randomBytes(32).toString('hex');
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + config.sessionTtlMs).toISOString();

  db.prepare(`
    INSERT INTO sessions (id, user_id, csrf_token, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(sessionId, userId, csrfToken, expiresAt);

  res.cookie(config.sessionCookieName, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.cookieSecure,
    maxAge: config.sessionTtlMs,
    path: '/',
  });

  res.cookie(config.csrfCookieName, csrfToken, {
    httpOnly: false,
    sameSite: 'lax',
    secure: config.cookieSecure,
    maxAge: config.sessionTtlMs,
    path: '/',
  });

  return { sessionId, csrfToken };
}

export function clearSessionCookies(res: Response): void {
  res.clearCookie(config.sessionCookieName, { path: '/' });
  res.clearCookie(config.csrfCookieName, { path: '/' });
}

export function attachSession(req: Request, _res: Response, next: NextFunction): void {
  const sid = req.cookies?.[config.sessionCookieName] as string | undefined;
  if (!sid) return next();

  const db = getDb();
  const row = db.prepare(`
    SELECT
      s.id AS session_id,
      s.csrf_token,
      s.expires_at,
      u.id,
      u.email,
      u.full_name,
      u.phone,
      u.role,
      u.email_verified,
      u.created_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ?
  `).get(sid) as
    | {
        session_id: string;
        csrf_token: string;
        expires_at: string;
        id: number;
        email: string;
        full_name: string;
        phone: string;
        role: 'customer' | 'admin';
        email_verified: number;
        created_at: string;
      }
    | undefined;

  if (!row) return next();

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(sid);
    return next();
  }

  req.sessionId = row.session_id;
  req.csrfToken = row.csrf_token;
  req.user = {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone || '',
    role: row.role,
    emailVerified: Boolean(row.email_verified),
    createdAt: row.created_at,
  };

  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  next();
}

export function verifyCsrf(req: Request, res: Response, next: NextFunction): void {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) return next();

  // Only enforce CSRF token match when an authenticated session cookie is present
  if (!req.sessionId || !req.csrfToken) return next();

  const headerToken = req.get('x-csrf-token');
  if (!headerToken || headerToken !== req.csrfToken) {
    res.status(403).json({ error: 'Invalid or missing CSRF token.' });
    return;
  }
  next();
}
