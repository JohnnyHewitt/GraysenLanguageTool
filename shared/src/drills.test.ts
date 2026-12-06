import { describe, expect, it } from 'vitest';
import { gradeConjugation, tensesUpTo } from './drills';

describe('tensesUpTo', () => {
  it('is cumulative by level and defaults to A1', () => {
    expect(tensesUpTo(null)).toEqual(['present']);
    expect(tensesUpTo('A2')).toEqual(['present', 'preterite', 'imperfect']);
    expect(tensesUpTo('B2')).toContain('present_subjunctive');
  });
});

describe('gradeConjugation', () => {
  it('requires the exact form', () => {
    expect(gradeConjugation('hablo', 'hablo')).toBe('correct');
    expect(gradeConjugation('habla', 'hablo')).toBe('wrong');
  });

  it('forgives a typed pronoun, case, and spacing', () => {
    expect(gradeConjugation('Yo  hablo', 'hablo')).toBe('correct');
    expect(gradeConjugation('he comido', 'he comido')).toBe('correct');
  });

  it('flags accent-only slips', () => {
    expect(gradeConjugation('hable', 'hablé')).toBe('accent');
  });
});
