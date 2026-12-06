import { Router } from 'express';
import { validateProfileName } from '@glt/shared';
import type { Db } from '../db/database';
import { createProfile, findProfileByName, getProfile, listProfiles } from '../db/profiles';

export function profilesRouter(db: Db): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    res.json(listProfiles(db));
  });

  router.get('/:id', (req, res) => {
    const profile = getProfile(db, Number(req.params.id));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    res.json(profile);
  });

  router.post('/', (req, res) => {
    const name = req.body?.name;
    const error = validateProfileName(name);
    if (error) {
      res.status(400).json({ error });
      return;
    }
    if (findProfileByName(db, name)) {
      res.status(409).json({ error: 'A profile with that name already exists' });
      return;
    }
    res.status(201).json(createProfile(db, name));
  });

  return router;
}
