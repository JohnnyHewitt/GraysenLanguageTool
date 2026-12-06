import { Router } from 'express';
import type { Db } from '../db/database';
import { getProfile } from '../db/profiles';
import { DEFAULT_COUNT, pickPronunciationItems } from '../db/pronunciation';

/** Mounted at /api/profiles/:profileId/pronunciation */
export function pronunciationRouter(db: Db): Router {
  const router = Router({ mergeParams: true });

  router.get<'/', { profileId: string }>('/', (req, res) => {
    const profile = getProfile(db, Number(req.params.profileId));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const requested = Number(req.query.count ?? DEFAULT_COUNT);
    const count = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), 20) : DEFAULT_COUNT;
    res.json({ items: pickPronunciationItems(db, profile.id, profile.level, count) });
  });

  return router;
}
