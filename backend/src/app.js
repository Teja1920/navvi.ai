import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import builderRoutes from './routes/builder.js';
import accountRoutes from './routes/account.js';
import { engineName } from './services/ai.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  // Preview HTML is loaded via srcdoc in a sandboxed iframe, so the API itself only serves JSON/HTML strings.
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientUrl.split(',').map((s) => s.trim()), credentials: false }));
  app.use(express.json({ limit: '200kb' }));
  if (!env.isProd) app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    ai: engineName(),
  }));

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api', accountRoutes);
  app.use('/api', builderRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
