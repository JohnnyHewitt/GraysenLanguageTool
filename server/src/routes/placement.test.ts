import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { seedCurriculum } from '../curriculum/seed';
import { openDatabase } from '../db/database';

async function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  const app = createApp(db);
  const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;
  return { app, base: `/api/profiles/${profile.id}` };
}

describe('placement routes', () => {
  it('serves a question and grades the answer', async () => {
    const { app, base } = await setup();
    const q = await request(app).get(`${base}/placement/question?level=A2`);
    expect(q.status).toBe(200);
    const graded = await request(app).post(`${base}/placement/answer`).send({ questionId: q.body.id, choice: q.body.options[0] });
    expect(graded.status).toBe(200);
    expect(typeof graded.body.correct).toBe('boolean');
  });

  it('validates level and question', async () => {
    const { app, base } = await setup();
    expect((await request(app).get(`${base}/placement/question?level=C1`)).status).toBe(400);
    expect((await request(app).post(`${base}/placement/answer`).send({ questionId: 'bad', choice: 'x' })).status).toBe(400);
  });

  it('sets the learner level, which then drives the drills', async () => {
    const { app, base } = await setup();
    const updated = await request(app).put(`${base}/level`).send({ level: 'B1' });
    expect(updated.body.level).toBe('B1');
    expect((await request(app).put(`${base}/level`).send({ level: 'Z9' })).status).toBe(400);
    expect((await request(app).put('/api/profiles/999/level').send({ level: 'A1' })).status).toBe(404);

    const drills = (await request(app).get(`${base}/drills`)).body.items as { tense: string }[];
    expect(drills.some((d) => ['future', 'conditional', 'present_perfect'].includes(d.tense))).toBe(true);
  });
});
