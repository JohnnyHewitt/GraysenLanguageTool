import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { seedCurriculum } from '../curriculum/seed';
import { openDatabase } from '../db/database';

function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  return createApp(db, { now: () => new Date('2026-01-10T09:00:00Z') });
}

describe('/api/profiles/:id/review', () => {
  it('returns a queue and grades an answer', async () => {
    const app = setup();
    const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;

    const queue = await request(app).get(`/api/profiles/${profile.id}/review`);
    expect(queue.status).toBe(200);
    expect(queue.body.cards.length).toBeGreaterThan(0);

    const card = queue.body.cards[0];
    const graded = await request(app).post(`/api/profiles/${profile.id}/review/${card.cardId}`).send({ answer: 'house' });
    expect(graded.status).toBe(200);
    expect(graded.body.result).toBe('correct');
  });

  it('validates input and ids', async () => {
    const app = setup();
    expect((await request(app).get('/api/profiles/999/review')).status).toBe(404);
    const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;
    expect((await request(app).post(`/api/profiles/${profile.id}/review/1`).send({})).status).toBe(400);
    expect((await request(app).post(`/api/profiles/${profile.id}/review/999`).send({ answer: 'x' })).status).toBe(404);
  });
});
