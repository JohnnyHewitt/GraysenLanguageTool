import { describe, expect, it } from 'vitest';
import { scorePronunciation, similarity } from './pronunciation';

describe('similarity', () => {
  it('ignores case, punctuation, and accents', () => {
    expect(similarity('Mañana', 'manana.')).toBe(100);
    expect(similarity('¿Por favor?', 'por favor')).toBe(100);
  });

  it('drops with each difference', () => {
    expect(similarity('perro', 'pero')).toBe(80);
    expect(similarity('casa', 'xyz')).toBe(0);
  });

  it('returns 0 for empty input', () => {
    expect(similarity('casa', '')).toBe(0);
  });
});

describe('scorePronunciation', () => {
  it('picks the best recognizer alternative', () => {
    const res = scorePronunciation('gracias', ['grasas', 'gracias']);
    expect(res).toMatchObject({ score: 100, tier: 'great', heard: 'gracias' });
  });

  it('is lenient about near misses', () => {
    expect(scorePronunciation('perro', ['pero']).tier).toBe('good');
  });

  it('encourages another try when far off or silent', () => {
    expect(scorePronunciation('biblioteca', ['bebe']).tier).toBe('keep-trying');
    expect(scorePronunciation('casa', []).tier).toBe('keep-trying');
  });
});
