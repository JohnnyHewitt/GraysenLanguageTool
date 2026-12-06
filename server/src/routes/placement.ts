import { Router } from 'express';
import type { PlacementAnswerRequest } from '@glt/shared';
import type { Db } from '../db/database';
import { gradePlacement, isCefrLevel, makePlacementQuestion } from '../db/placement';
import { getProfile, setProfileLevel } from '../db/profiles';

/** Mounted at /api/profiles/:profileId — placement questions plus setting the learner's level. */
export function placementRouter(db: Db): Router {
  const router = Router({ mergeParams: true });

  router.get<'/placement/question', { profileId: string }>('/placement/question', (req, res) => {
    if (!getProfile(db, Number(req.params.profileId))) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const level = req.query.level;
    if (!isCefrLevel(level)) {
      res.status(400).json({ error: 'level must be A1, A2, B1, or B2' });
      return;
    }
    const exclude = new Set(typeof req.query.exclude === 'string' && req.query.exclude ? req.query.exclude.split(',') : []);
    const question = makePlacementQuestion(db, level, exclude);
    if (!question) {
      res.status(404).json({ error: 'No more questions at this level' });
      return;
    }
    res.json(question);
  });

  router.post<'/placement/answer', { profileId: string }>('/placement/answer', (req, res) => {
    const body = req.body as Partial<PlacementAnswerRequest> | undefined;
    if (typeof body?.questionId !== 'string' || typeof body.choice !== 'string') {
      res.status(400).json({ error: 'questionId and choice are required' });
      return;
    }
    const result = gradePlacement(db, body.questionId, body.choice);
    if (!result) {
      res.status(400).json({ error: 'Unknown question' });
      return;
    }
    res.json(result);
  });

  router.put<'/level', { profileId: string }>('/level', (req, res) => {
    const level = req.body?.level;
    if (!isCefrLevel(level)) {
      res.status(400).json({ error: 'level must be A1, A2, B1, or B2' });
      return;
    }
    const profile = setProfileLevel(db, Number(req.params.profileId), level);
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.json(profile);
  });

  return router;
}
