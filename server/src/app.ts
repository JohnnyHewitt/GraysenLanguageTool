import path from 'node:path';
import express from 'express';
import { buildHealth } from '@glt/shared';
import type { AiClient } from './ai/types';
import type { Db } from './db/database';
import { aiRouter, type AiStatus } from './routes/ai';
import { conversationsRouter } from './routes/conversations';
import { drillsRouter } from './routes/drills';
import { placementRouter } from './routes/placement';
import { profilesRouter } from './routes/profiles';
import { pronunciationRouter } from './routes/pronunciation';
import { reviewRouter } from './routes/review';

export interface AppOptions {
  /** Clock, injectable for tests. */
  now?: () => Date;
  /** AI provider; null disables AI features (they fall back to rule-based content). */
  ai?: AiClient | null;
  /** What /api/ai/status reports. */
  aiStatus?: AiStatus;
  /** Built web app to serve (production). Omitted in dev, where Vite serves the client. */
  clientDir?: string | null;
}

export function createApp(db: Db, options: AppOptions = {}) {
  const opts: Required<AppOptions> = {
    now: () => new Date(),
    ai: null,
    aiStatus: { configured: Boolean(options.ai) },
    clientDir: null,
    ...options,
  };
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json(buildHealth());
  });

  app.use('/api/ai', aiRouter(db, opts.ai, opts.aiStatus));
  app.use('/api/profiles/:profileId/review', reviewRouter(db, opts));
  app.use('/api/profiles/:profileId/pronunciation', pronunciationRouter(db));
  app.use('/api/profiles/:profileId/drills', drillsRouter(db, opts.ai));
  app.use('/api/profiles/:profileId/conversations', conversationsRouter(db, opts.ai));
  app.use('/api/profiles/:profileId', placementRouter(db));
  app.use('/api/profiles', profilesRouter(db));
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  if (opts.clientDir) {
    const indexHtml = path.join(opts.clientDir, 'index.html');
    app.use(express.static(opts.clientDir));
    // Single-page app: any other GET returns the app shell.
    app.get('*', (_req, res) => {
      res.sendFile(indexHtml);
    });
  }

  return app;
}
