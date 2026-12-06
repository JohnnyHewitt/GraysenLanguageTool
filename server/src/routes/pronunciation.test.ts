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

describe('/api/profiles/:id/pronunciation', () => {
  it('returns the requested number of items, clamped to 20', async () => {
    const app = setup();
    const profile = (await request(app).post('/api/profiles').send({ name: 'Ana' })).body;
    expect((await request(app).get(`/api/profiles/${profile.id}/pronunciation?count=3`)).body.items).toHaveLength(3);
    expect((await request(app).get(`/api/profiles/${profile.id}/pronunciation?count=500`)).body.items).toHaveLength(20);
  });

  it('404s for an unknown profile', async () => {
    expect((await request(setup()).get('/api/profiles/999/pronunciation')).status).toBe(404);
  });
});
