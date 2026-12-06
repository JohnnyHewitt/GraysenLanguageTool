import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { openDatabase } from '../db/database';

const newApp = () => createApp(openDatabase(':memory:'));

describe('/api/profiles', () => {
  it('starts empty', async () => {
    const res = await request(newApp()).get('/api/profiles');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('creates, lists, and fetches a profile', async () => {
    const app = newApp();
    const created = await request(app).post('/api/profiles').send({ name: '  Graysen ' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ name: 'Graysen', level: null, streakCount: 0 });

    const list = await request(app).get('/api/profiles');
    expect(list.body).toHaveLength(1);

    const one = await request(app).get(`/api/profiles/${created.body.id}`);
    expect(one.body.name).toBe('Graysen');
  });

  it('rejects invalid and duplicate names', async () => {
    const app = newApp();
    expect((await request(app).post('/api/profiles').send({ name: '' })).status).toBe(400);
    await request(app).post('/api/profiles').send({ name: 'Ana' });
    expect((await request(app).post('/api/profiles').send({ name: 'ana' })).status).toBe(409);
  });

  it('returns 404 for an unknown profile', async () => {
    expect((await request(newApp()).get('/api/profiles/999')).status).toBe(404);
  });
});
