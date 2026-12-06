import { Router } from 'express';
import type { ReviewQueue } from '@glt/shared';
import type { Db } from '../db/database';
import { getReviewQueue, submitAnswer } from '../db/cards';
import { getProfile } from '../db/profiles';
import type { AppOptions } from '../app';

/** Mounted at /api/profiles/:profileId/review */
export function reviewRouter(db: Db, { now }: Required<AppOptions>): Router {
  const router = Router({ mergeParams: true });

  router.get<'/', { profileId: string }>('/', (req, res) => {
    const profile = getProfile(db, Number(req.params.profileId));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const body: ReviewQueue = { cards: getReviewQueue(db, profile.id, profile.level, now()) };
    res.json(body);
  });

  router.post<'/:cardId', { profileId: string; cardId: string }>('/:cardId', (req, res) => {
    const answer = req.body?.answer;
    if (typeof answer !== 'string') {
      res.status(400).json({ error: 'answer is required' });
      return;
    }
    const result = submitAnswer(db, Number(req.params.profileId), Number(req.params.cardId), answer, now());
    if (!result) {
      res.status(404).json({ error: 'Card not found' });
      return;
    }
    res.json(result);
  });

  return router;
}
