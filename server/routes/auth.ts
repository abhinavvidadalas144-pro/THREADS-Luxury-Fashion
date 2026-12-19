import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/database.ts';
import {
  authLimiter,
  clearSessionCookies,
  createSession,
  requireAuth,
} from '../middleware/auth.ts';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(128),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40).optional().default(''),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

const forgotSchema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
});

const resetSchema = z.object({
  token: z.string().trim().min(16).max(128),
  newPassword: z.string().min(8).max(128),
});

authRouter.post('/register', authLimiter, (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
    return;
  }

  const { email, password, fullName, phone } = parsed.data;
  const db = getDb();

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db.prepare(`
    INSERT INTO users (email, password_hash, full_name, phone, role, email_verified)
    VALUES (?, ?, ?, ?, 'customer', 0)
  `).run(email, passwordHash, fullName, phone);

  const userId = Number(result.lastInsertRowid);
  const verifyToken = crypto.randomBytes(24).toString('hex');
  const verifyExpires = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();

  db.prepare(`
    INSERT INTO email_verifications (token, user_id, expires_at)
    VALUES (?, ?, ?)
  `).run(verifyToken, userId, verifyExpires);

  createSession(res, userId);

  const user = db.prepare(`
    SELECT id, email, full_name, phone, role, email_verified, created_at
    FROM users WHERE id = ?
  `).get(userId) as {
    id: number;
    email: string;
    full_name: string;
    phone: string;
    role: 'customer' | 'admin';
    email_verified: number;
    created_at: string;
  };

  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      emailVerified: Boolean(user.email_verified),
      createdAt: user.created_at,
    },
    devSimulation: {
      note: 'Development-mode simulation: no external email was sent.',
      verificationToken: verifyToken,
    },
  });
});

authRouter.post('/login', authLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  const { email, password } = parsed.data;
  const db = getDb();
  const user = db.prepare(`
    SELECT id, email, password_hash, full_name, phone, role, email_verified, created_at
    FROM users WHERE email = ?
  `).get(email) as
    | {
        id: number;
        email: string;
        password_hash: string;
        full_name: string;
        phone: string;
        role: 'customer' | 'admin';
        email_verified: number;
        created_at: string;
      }
    | undefined;

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  createSession(res, user.id);

  res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      phone: user.phone,
      role: user.role,
      emailVerified: Boolean(user.email_verified),
      createdAt: user.created_at,
    },
  });
});

authRouter.post('/logout', (req, res) => {
  if (req.sessionId) {
    getDb().prepare('DELETE FROM sessions WHERE id = ?').run(req.sessionId);
  }
  clearSessionCookies(res);
  res.json({ ok: true });
});

authRouter.get('/me', (req, res) => {
  res.json({ user: req.user || null });
});

authRouter.patch('/profile', requireAuth, (req, res) => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }

  const db = getDb();
  db.prepare(`
    UPDATE users SET full_name = ?, phone = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(parsed.data.fullName, parsed.data.phone, req.user!.id);

  res.json({
    user: {
      ...req.user!,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
    },
  });
});

authRouter.post('/change-password', requireAuth, (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Password must be at least 8 characters.' });
    return;
  }

  const db = getDb();
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as {
    password_hash: string;
  };

  if (!bcrypt.compareSync(parsed.data.currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }

  const nextHash = bcrypt.hashSync(parsed.data.newPassword, 10);
  db.prepare(`
    UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?
  `).run(nextHash, req.user!.id);

  res.json({ message: 'Password updated successfully.' });
});

authRouter.post('/forgot-password', authLimiter, (req, res) => {
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email is required.' });
    return;
  }

  const db = getDb();
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(parsed.data.email) as
    | { id: number }
    | undefined;

  if (!user) {
    res.json({
      message: 'If an account matches that email, a development-mode reset token has been generated.',
    });
    return;
  }

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();

  db.prepare(`
    INSERT INTO password_resets (token, user_id, expires_at)
    VALUES (?, ?, ?)
  `).run(token, user.id, expiresAt);

  res.json({
    message: 'Development-mode password reset token generated (no real email sent).',
    devSimulation: {
      note: 'Simulated email delivery for prototype testing.',
      resetToken: token,
      expiresAt,
    },
  });
});

authRouter.post('/reset-password', authLimiter, (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid reset token and 8+ character password are required.' });
    return;
  }

  const db = getDb();
  const row = db.prepare(`
    SELECT token, user_id, expires_at, used_at
    FROM password_resets
    WHERE token = ?
  `).get(parsed.data.token) as
    | { token: string; user_id: number; expires_at: string; used_at: string | null }
    | undefined;

  if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'Reset token is invalid or expired.' });
    return;
  }

  const hash = bcrypt.hashSync(parsed.data.newPassword, 10);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(
    hash,
    row.user_id
  );
  db.prepare("UPDATE password_resets SET used_at = datetime('now') WHERE token = ?").run(row.token);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(row.user_id);

  res.json({ message: 'Password has been reset. Please sign in with your new password.' });
});

authRouter.post('/request-verification', requireAuth, (req, res) => {
  if (req.user!.emailVerified) {
    res.json({ message: 'Email is already verified.' });
    return;
  }
  const db = getDb();
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
  db.prepare('INSERT INTO email_verifications (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    req.user!.id,
    expiresAt
  );
  res.json({
    message: 'Development-mode verification token generated (no real email sent).',
    devSimulation: { verificationToken: token },
  });
});

authRouter.post('/verify-email', (req, res) => {
  const token = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
  if (!token) {
    res.status(400).json({ error: 'Verification token is required.' });
    return;
  }

  const db = getDb();
  const row = db.prepare(`
    SELECT token, user_id, expires_at, used_at
    FROM email_verifications WHERE token = ?
  `).get(token) as
    | { token: string; user_id: number; expires_at: string; used_at: string | null }
    | undefined;

  if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
    res.status(400).json({ error: 'Verification token is invalid or expired.' });
    return;
  }

  db.prepare("UPDATE users SET email_verified = 1, updated_at = datetime('now') WHERE id = ?").run(
    row.user_id
  );
  db.prepare("UPDATE email_verifications SET used_at = datetime('now') WHERE token = ?").run(
    row.token
  );

  res.json({ message: 'Email verified successfully (development simulation).' });
});
