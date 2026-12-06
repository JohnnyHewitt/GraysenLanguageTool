import { Router } from 'express';
import type { DrillAnswerRequest, DrillSet } from '@glt/shared';
import type { AiClient } from '../ai/types';
import type { Db } from '../db/database';
import { answerDrill, buildDrillSet } from '../db/drills';
import { getProfile } from '../db/profiles';

/** Mounted at /api/profiles/:profileId/drills */
export function drillsRouter(db: Db, ai: AiClient | null): Router {
  const router = Router({ mergeParams: true });

  router.get<'/', { profileId: string }>('/', (req, res) => {
    const profile = getProfile(db, Number(req.params.profileId));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const body: DrillSet = { items: buildDrillSet(db, profile.level) };
    res.json(body);
  });

  router.post<'/answer', { profileId: string }>('/answer', async (req, res) => {
    const profile = getProfile(db, Number(req.params.profileId));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    const body = req.body as Partial<DrillAnswerRequest> | undefined;
    if (
      typeof body?.answer !== 'string' ||
      typeof body.infinitive !== 'string' ||
      typeof body.tense !== 'string' ||
      typeof body.person !== 'number'
    ) {
      res.status(400).json({ error: 'infinitive, tense, person, and answer are required' });
      return;
    }
    const result = await answerDrill(db, ai, profile.id, body as DrillAnswerRequest);
    if (!result) {
      res.status(400).json({ error: 'Unknown verb, tense, or person' });
      return;
    }
    res.json(result);
  });

  return router;
}
