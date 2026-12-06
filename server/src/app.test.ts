import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from './app';
import { openDatabase } from './db/database';

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(createApp(openDatabase(':memory:'))).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
