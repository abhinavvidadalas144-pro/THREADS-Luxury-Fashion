import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.ts';
import { getDb, initSchema } from './db/database.ts';
import { seedDatabase } from './db/seed.ts';
import { attachSession, verifyCsrf } from './middleware/auth.ts';
import { authRouter } from './routes/auth.ts';
import { productsRouter } from './routes/products.ts';
import { cartRouter } from './routes/cart.ts';
import { wishlistRouter } from './routes/wishlist.ts';
import { ordersRouter } from './routes/orders.ts';
import { adminRouter } from './routes/admin.ts';

// Ensure DB schema exists and seed if empty
initSchema();
const existingProducts = getDb().prepare('SELECT COUNT(*) AS c FROM products').get() as { c: number };
if (existingProducts.c === 0) {
  seedDatabase();
}

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(attachSession);
app.use(verifyCsrf);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'threads-backend-prototype' });
});

app.use('/api/auth', authRouter);
app.use('/api', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api', ordersRouter);
app.use('/api/admin', adminRouter);

// Safe global error handler (never leaks stack traces)
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[THREADS API Error]', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(config.port, () => {
  console.log(`THREADS API server listening on http://localhost:${config.port}`);
});
