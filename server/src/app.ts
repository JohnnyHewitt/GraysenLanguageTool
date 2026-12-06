import express from 'express';
import { buildHealth } from '@glt/shared';
import type { AiClient } from './ai/types';
import type { Db } from './db/database';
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
}

export function createApp(db: Db, options: AppOptions = {}) {
  const opts: Required<AppOptions> = { now: () => new Date(), ai: null, ...options };
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json(buildHealth());
  });

  app.use('/api/profiles/:profileId/review', reviewRouter(db, opts));
  app.use('/api/profiles/:profileId/pronunciation', pronunciationRouter(db));
  app.use('/api/profiles/:profileId/drills', drillsRouter(db, opts.ai));
  app.use('/api/profiles/:profileId', placementRouter(db));
  app.use('/api/profiles', profilesRouter(db));

  return app;
}
