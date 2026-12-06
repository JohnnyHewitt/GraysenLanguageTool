import { Router } from 'express';
import { MESSAGE_MAX_LENGTH } from '@glt/shared';
import type { AiClient } from '../ai/types';
import { getConversation, pickTopic, sendMessage, startConversation } from '../db/conversations';
import type { Db } from '../db/database';
import { getProfile } from '../db/profiles';

const AI_OFF = 'Conversation practice needs the AI tutor, which isn’t configured right now.';
const AI_FAILED = 'The tutor couldn’t answer just now — please try again in a moment.';

/** Mounted at /api/profiles/:profileId/conversations */
export function conversationsRouter(db: Db, ai: AiClient | null): Router {
  const router = Router({ mergeParams: true });

  router.post<'/', { profileId: string }>('/', async (req, res) => {
    const profile = getProfile(db, Number(req.params.profileId));
    if (!profile) {
      res.status(404).json({ error: 'Profile not found' });
      return;
    }
    if (!ai) {
      res.status(503).json({ error: AI_OFF });
      return;
    }
    try {
      res.status(201).json(await startConversation(db, ai, profile, pickTopic(profile, req.body?.topic)));
    } catch (err) {
      console.warn('Conversation start failed:', err instanceof Error ? err.message : err);
      res.status(502).json({ error: AI_FAILED });
    }
  });

  router.get<'/:conversationId', { profileId: string; conversationId: string }>('/:conversationId', (req, res) => {
    const convo = getConversation(db, Number(req.params.profileId), Number(req.params.conversationId));
    if (!convo) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }
    res.json(convo);
  });

  router.post<'/:conversationId/messages', { profileId: string; conversationId: string }>(
    '/:conversationId/messages',
    async (req, res) => {
      const profile = getProfile(db, Number(req.params.profileId));
      if (!profile) {
        res.status(404).json({ error: 'Profile not found' });
        return;
      }
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!text || text.length > MESSAGE_MAX_LENGTH) {
        res.status(400).json({ error: `Message must be 1–${MESSAGE_MAX_LENGTH} characters` });
        return;
      }
      if (!ai) {
        res.status(503).json({ error: AI_OFF });
        return;
      }
      try {
        const convo = await sendMessage(db, ai, profile, Number(req.params.conversationId), text);
        if (!convo) {
          res.status(404).json({ error: 'Conversation not found' });
          return;
        }
        res.json(convo);
      } catch (err) {
        console.warn('Conversation turn failed:', err instanceof Error ? err.message : err);
        res.status(502).json({ error: AI_FAILED });
      }
    },
  );

  return router;
}
