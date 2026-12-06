import { describe, expect, it } from 'vitest';
import { CEFR_LEVELS, validateCurriculum } from '@glt/shared';
import { openDatabase } from '../db/database';
import { SEED_CURRICULUM, seedCurriculum } from './seed';

const { vocab, verbs, topics } = SEED_CURRICULUM;

describe('seed curriculum content', () => {
  it('passes validation', () => {
    expect(validateCurriculum(vocab, verbs, topics)).toEqual([]);
  });

  it('has about 100 vocab items for every level', () => {
    for (const level of CEFR_LEVELS) {
      const file = vocab.find((f) => f.level === level);
      expect(file, level).toBeDefined();
      expect(file!.items.length, level).toBeGreaterThanOrEqual(95);
    }
  });

  it('keeps Spanish accents and ñ', () => {
    const all = vocab.flatMap((f) => f.items.map((i) => i.es));
    for (const word of ['niño', 'día', 'mañana', 'país', 'avión', 'difícil', 'también', 'éxito', 'ámbito']) {
      expect(all).toContain(word);
    }
    for (const unaccented of ['nino', 'dia', 'manana', 'pais', 'avion', 'dificil', 'tambien', 'exito']) {
      expect(all).not.toContain(unaccented);
    }
  });

  it('has drill verbs and a grammar topic at every level', () => {
    for (const level of CEFR_LEVELS) {
      expect(verbs.some((v) => v.level === level), level).toBe(true);
      expect(topics.some((t) => t.level === level), level).toBe(true);
    }
  });
});

describe('validateCurriculum', () => {
  it('reports duplicates, bad gender, and bad overrides', () => {
    const errors = validateCurriculum(
      [
        {
          level: 'A1',
          items: [
            { es: 'casa', en: ['house'], pos: 'noun', gender: 'f' },
            { es: 'casa', en: ['home'], pos: 'noun' },
          ],
        },
      ],
      [{ infinitive: 'ser', en: 'to be', level: 'A1', overrides: { present: ['soy', 'eres'] as never } }],
      [],
    );
    expect(errors.some((e) => e.includes('duplicate'))).toBe(true);
    expect(errors.some((e) => e.includes('gender'))).toBe(true);
    expect(errors.some((e) => e.includes('six lowercase forms'))).toBe(true);
  });
});

describe('seedCurriculum', () => {
  it('loads everything into a fresh database', () => {
    const db = openDatabase(':memory:');
    const counts = seedCurriculum(db);
    const count = (table: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;
    expect(count('vocab_items')).toBe(counts.vocab);
    expect(count('verbs')).toBe(counts.verbs);
    expect(count('grammar_topics')).toBe(counts.topics);
  });

  it('is idempotent', () => {
    const db = openDatabase(':memory:');
    seedCurriculum(db);
    seedCurriculum(db);
    const n = (db.prepare('SELECT COUNT(*) AS n FROM vocab_items').get() as { n: number }).n;
    expect(n).toBe(vocab.reduce((sum, f) => sum + f.items.length, 0));
  });
});
