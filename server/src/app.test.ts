import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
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

describe('serving the web app', () => {
  function clientDir() {
    const dir = mkdtempSync(path.join(tmpdir(), 'glt-client-'));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>app</title>');
    writeFileSync(path.join(dir, 'app.js'), 'console.log(1)');
    return dir;
  }

  it('serves static files and falls back to index.html for app routes', async () => {
    const app = createApp(openDatabase(':memory:'), { clientDir: clientDir() });
    expect((await request(app).get('/app.js')).text).toContain('console.log');
    const shell = await request(app).get('/some/page');
    expect(shell.status).toBe(200);
    expect(shell.text).toContain('<title>app</title>');
  });

  it('keeps unknown API routes as JSON 404s', async () => {
    const app = createApp(openDatabase(':memory:'), { clientDir: clientDir() });
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Not found');
  });
});
