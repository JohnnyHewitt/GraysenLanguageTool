import { Router } from 'express';
import { recordUsage } from '../ai/cache';
import type { AiClient, ModelTier } from '../ai/types';
import type { Db } from '../db/database';

export interface AiStatus {
  configured: boolean;
  resource?: string;
  models?: Record<ModelTier, string>;
  missing?: string[];
  error?: string;
}

/** Mounted at /api/ai — connection status and a dev round-trip check. Never exposes the API key. */
export function aiRouter(db: Db, ai: AiClient | null, status: AiStatus): Router {
  const router = Router();

  router.get('/status', (_req, res) => {
    res.json(status);
  });

  router.post('/ping', async (req, res) => {
    if (!ai) {
      res.status(503).json({ error: 'AI is not configured', ...status });
      return;
    }
    const tier: ModelTier = req.query.tier === 'strong' ? 'strong' : 'cheap';
    try {
      const reply = await ai.complete({
        tier,
        feature: 'ping',
        maxTokens: 60,
        system: 'You are a friendly Spanish tutor. Reply with one short, encouraging sentence in Spanish.',
        messages: [{ role: 'user', content: 'Hola, ¿estás listo para enseñarme español?' }],
      });
      recordUsage(db, { feature: 'ping', model: reply.model, inputTokens: reply.inputTokens, outputTokens: reply.outputTokens });
      res.json({ tier, ...reply });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : String(err) });
    }
  });

  return router;
}
