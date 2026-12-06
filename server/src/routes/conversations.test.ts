import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import type { AiClient } from '../ai/types';
import { openDatabase } from '../db/database';

const echoAi: AiClient = {
  complete: async (req) => ({
    text: `Recibí: ${req.messages.at(-1)!.content}`,
    model: 'mock',
    inputTokens: 10,
    outputTokens: 5,
  }),
};

async function setup(ai: AiClient | null) {
  const app = createApp(openDatabase(':memory:'), { ai });
  const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;
  return { app, base: `/api/profiles/${profile.id}/conversations` };
}

describe('/api/profiles/:id/conversations', () => {
  it('starts, continues, and fetches a conversation', async () => {
    const { app, base } = await setup(echoAi);
    const started = await request(app).post(base).send({ topic: 'mi perro' });
    expect(started.status).toBe(201);
    expect(started.body).toMatchObject({ topic: 'mi perro', done: false, tokensUsed: 15 });

    const id = started.body.conversationId;
    const turn = await request(app).post(`${base}/${id}/messages`).send({ text: 'Tengo un perro' });
    expect(turn.body.messages.at(-1).content).toBe('Recibí: Tengo un perro');

    const fetched = await request(app).get(`${base}/${id}`);
    expect(fetched.body.messages).toHaveLength(3);
  });

  it('explains when AI is off', async () => {
    const { app, base } = await setup(null);
    const res = await request(app).post(base).send({});
    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/AI tutor/);
  });

  it('validates messages and ids', async () => {
    const { app, base } = await setup(echoAi);
    const id = (await request(app).post(base).send({})).body.conversationId;
    expect((await request(app).post(`${base}/${id}/messages`).send({ text: '' })).status).toBe(400);
    expect((await request(app).post(`${base}/${id}/messages`).send({ text: 'x'.repeat(501) })).status).toBe(400);
    expect((await request(app).post(`${base}/999/messages`).send({ text: 'hola' })).status).toBe(404);
    expect((await request(app).get(`${base}/999`)).status).toBe(404);
  });

  it('returns a friendly 502 when the tutor fails', async () => {
    const failing: AiClient = { complete: async () => Promise.reject(new Error('down')) };
    const { app, base } = await setup(failing);
    const res = await request(app).post(base).send({});
    expect(res.status).toBe(502);
    expect(res.body.error).toMatch(/try again/);
  });
});
