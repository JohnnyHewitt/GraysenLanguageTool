import { describe, expect, it } from 'vitest';
import { CEFR_LEVELS } from '@glt/shared';
import { seedCurriculum } from '../curriculum/seed';
import { openDatabase } from './database';
import { gradePlacement, makePlacementQuestion } from './placement';

function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  return db;
}

describe('makePlacementQuestion', () => {
  it('builds four distinct options including the answer, at every level', () => {
    const db = setup();
    for (const level of CEFR_LEVELS) {
      for (let i = 0; i < 20; i++) {
        const q = makePlacementQuestion(db, level, new Set())!;
        expect(q.level).toBe(level);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        const graded = gradePlacement(db, q.id, q.options[0])!;
        expect(q.options).toContain(graded.answer);
      }
    }
  });

  it('avoids excluded questions', () => {
    const db = setup();
    const seen = new Set<string>();
    for (let i = 0; i < 15; i++) {
      const q = makePlacementQuestion(db, 'A1', seen)!;
      expect(seen.has(q.id)).toBe(false);
      seen.add(q.id);
    }
  });
});

describe('gradePlacement', () => {
  it('grades vocab and verb questions from the id', () => {
    const db = setup();
    expect(gradePlacement(db, 'v|casa', 'house')).toEqual({ correct: true, answer: 'house' });
    expect(gradePlacement(db, 'v|casa', 'dog')).toEqual({ correct: false, answer: 'house' });
    expect(gradePlacement(db, 'c|tener|preterite|0', 'tuve')).toEqual({ correct: true, answer: 'tuve' });
  });

  it('rejects malformed ids', () => {
    const db = setup();
    expect(gradePlacement(db, 'v|nope', 'x')).toBeNull();
    expect(gradePlacement(db, 'c|tener|nope|0', 'x')).toBeNull();
    expect(gradePlacement(db, 'c|tener|present|7', 'x')).toBeNull();
    expect(gradePlacement(db, 'garbage', 'x')).toBeNull();
  });
});
