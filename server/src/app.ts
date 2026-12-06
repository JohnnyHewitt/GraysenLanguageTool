import express from 'express';
import { buildHealth } from '@glt/shared';
import type { Db } from './db/database';
import { profilesRouter } from './routes/profiles';

export function createApp(db: Db) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json(buildHealth());
  });

  app.use('/api/profiles', profilesRouter(db));

  return app;
}
