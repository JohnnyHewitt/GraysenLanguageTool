import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { seedCurriculum } from '../curriculum/seed';
import { openDatabase } from '../db/database';

function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  return createApp(db);
}

describe('/api/profiles/:id/drills', () => {
  it('serves a drill set and grades an answer', async () => {
    const app = setup();
    const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;

    const set = await request(app).get(`/api/profiles/${profile.id}/drills`);
    expect(set.status).toBe(200);
    expect(set.body.items.length).toBeGreaterThan(0);

    const graded = await request(app)
      .post(`/api/profiles/${profile.id}/drills/answer`)
      .send({ infinitive: 'hablar', tense: 'present', person: 3, answer: 'hablamos' });
    expect(graded.body).toMatchObject({ result: 'correct', expected: 'hablamos' });
  });

  it('validates the request', async () => {
    const app = setup();
    const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;
    const url = `/api/profiles/${profile.id}/drills/answer`;
    expect((await request(app).post(url).send({ answer: 'x' })).status).toBe(400);
    expect(
      (await request(app).post(url).send({ infinitive: 'nope', tense: 'present', person: 0, answer: 'x' })).status,
    ).toBe(400);
    expect((await request(app).get('/api/profiles/999/drills')).status).toBe(404);
  });
});
