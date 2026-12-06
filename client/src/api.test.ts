import { describe, expect, it } from 'vitest';
import { buildHealth } from '@glt/shared';
import { describeHealth } from './api';

describe('describeHealth', () => {
  it('shows connecting before a response', () => {
    expect(describeHealth(null, null)).toBe('Connecting…');
  });

  it('shows the greeting when healthy', () => {
    expect(describeHealth(buildHealth(), null)).toContain('Hola');
  });

  it('shows the error when unreachable', () => {
    expect(describeHealth(null, 'boom')).toContain('boom');
  });
});
