import { describe, expect, it } from 'vitest';
import { parseProfileId } from './selectedProfile';

describe('parseProfileId', () => {
  it('parses a positive integer id', () => {
    expect(parseProfileId('3')).toBe(3);
  });

  it('rejects missing or invalid values', () => {
    expect(parseProfileId(null)).toBeNull();
    expect(parseProfileId('')).toBeNull();
    expect(parseProfileId('abc')).toBeNull();
    expect(parseProfileId('0')).toBeNull();
    expect(parseProfileId('1.5')).toBeNull();
  });
});
