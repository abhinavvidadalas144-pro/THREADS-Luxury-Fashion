import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  dbPath: path.resolve(process.cwd(), process.env.DB_PATH || './server/data/threads.db'),
  sessionSecret: process.env.SESSION_SECRET || 'dev-fallback-do-not-use-in-prod',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  sessionCookieName: 'threads_sid',
  csrfCookieName: 'threads_csrf',
  sessionTtlMs: 1000 * 60 * 60 * 24 * 7, // 7 days
  demoCustomerEmail: process.env.DEMO_CUSTOMER_EMAIL || 'claire@threads-atelier.com',
  demoCustomerPassword: process.env.DEMO_CUSTOMER_PASSWORD || 'ThreadsClient2026!',
  demoAdminEmail: process.env.DEMO_ADMIN_EMAIL || 'admin@threads-atelier.com',
  demoAdminPassword: process.env.DEMO_ADMIN_PASSWORD || 'ThreadsAdmin2026!',
};
