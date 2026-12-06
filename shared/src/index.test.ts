import { describe, expect, it } from 'vitest';
import { APP_NAME, buildHealth } from './index';

describe('buildHealth', () => {
  it('reports ok with the app name and a Spanish greeting', () => {
    const health = buildHealth();
    expect(health.status).toBe('ok');
    expect(health.app).toBe(APP_NAME);
    expect(health.greeting).toContain('Hola');
  });
});
