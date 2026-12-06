import { describe, expect, it } from 'vitest';
import { PROFILE_NAME_MAX, validateProfileName } from './profile';

describe('validateProfileName', () => {
  it('accepts a normal name', () => {
    expect(validateProfileName('Graysen')).toBeNull();
  });

  it('rejects empty, blank, and non-string names', () => {
    expect(validateProfileName('')).not.toBeNull();
    expect(validateProfileName('   ')).not.toBeNull();
    expect(validateProfileName(42)).not.toBeNull();
  });

  it('rejects names that are too long', () => {
    expect(validateProfileName('x'.repeat(PROFILE_NAME_MAX + 1))).not.toBeNull();
  });
});
