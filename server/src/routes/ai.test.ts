import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import type { AiClient } from '../ai/types';
import { openDatabase } from '../db/database';

describe('/api/ai', () => {
  it('reports when AI is not configured', async () => {
    const app = createApp(openDatabase(':memory:'), { aiStatus: { configured: false, missing: ['FOUNDRY_API_KEY'] } });
    expect((await request(app).get('/api/ai/status')).body).toEqual({ configured: false, missing: ['FOUNDRY_API_KEY'] });
    expect((await request(app).post('/api/ai/ping')).status).toBe(503);
  });

  it('round-trips through the AI client and logs usage', async () => {
    const db = openDatabase(':memory:');
    const ai: AiClient = {
      complete: async (req) => ({ text: `¡Claro que sí! (${req.tier})`, model: 'mock', inputTokens: 20, outputTokens: 8 }),
    };
    const app = createApp(db, { ai, aiStatus: { configured: true, resource: 'r' } });

    const res = await request(app).post('/api/ai/ping?tier=strong');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ tier: 'strong', text: '¡Claro que sí! (strong)', model: 'mock' });
    expect(db.prepare('SELECT feature, output_tokens FROM usage').all()).toEqual([{ feature: 'ping', output_tokens: 8 }]);
  });

  it('returns 502 when the provider fails', async () => {
    const ai: AiClient = { complete: async () => Promise.reject(new Error('boom')) };
    const app = createApp(openDatabase(':memory:'), { ai, aiStatus: { configured: true } });
    const res = await request(app).post('/api/ai/ping');
    expect(res.status).toBe(502);
    expect(res.body.error).toBe('boom');
  });
});
