import { describe, expect, it } from 'vitest';
import { checkAnswer, levenshtein, normalize, stripAccents } from './answers';

describe('normalize', () => {
  it('lowercases, trims, drops punctuation and leading articles', () => {
    expect(normalize('  ¡La Casa! ', 'es')).toBe('casa');
    expect(normalize('To  Speak.', 'en')).toBe('speak');
    expect(normalize('the house', 'en')).toBe('house');
  });
});

describe('stripAccents', () => {
  it('removes accents and the ñ tilde', () => {
    expect(stripAccents('mañana también')).toBe('manana tambien');
  });
});

describe('levenshtein', () => {
  it('counts edits', () => {
    expect(levenshtein('casa', 'casa')).toBe(0);
    expect(levenshtein('casa', 'caza')).toBe(1);
    expect(levenshtein('perro', 'pero')).toBe(1);
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('checkAnswer', () => {
  it('accepts exact answers, ignoring articles and case', () => {
    expect(checkAnswer('La casa', ['casa'], 'es').result).toBe('correct');
    expect(checkAnswer('to eat', ['to eat'], 'en').result).toBe('correct');
    expect(checkAnswer('eat', ['to eat'], 'en').result).toBe('correct');
  });

  it('accepts any listed gloss and reports which one matched', () => {
    expect(checkAnswer('home', ['house', 'home'], 'en')).toEqual({ result: 'correct', matched: 'home' });
  });

  it('flags missing accents gently', () => {
    expect(checkAnswer('manana', ['mañana'], 'es').result).toBe('accent');
    expect(checkAnswer('dificil', ['difícil'], 'es').result).toBe('accent');
  });

  it('treats a small typo as a near miss', () => {
    expect(checkAnswer('hause', ['house'], 'en').result).toBe('typo');
    expect(checkAnswer('hauss', ['house'], 'en').result).toBe('wrong');
    expect(checkAnswer('restaurnte', ['restaurante'], 'es').result).toBe('typo');
  });

  it('does not allow typos on very short words', () => {
    expect(checkAnswer('sal', ['sol'], 'es').result).toBe('wrong');
  });

  it('rejects wrong and empty answers', () => {
    expect(checkAnswer('perro', ['gato'], 'es').result).toBe('wrong');
    expect(checkAnswer('', ['gato'], 'es').result).toBe('wrong');
  });
});
