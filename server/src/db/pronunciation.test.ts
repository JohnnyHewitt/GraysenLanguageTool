import { describe, expect, it } from 'vitest';
import { seedCurriculum } from '../curriculum/seed';
import { getReviewQueue } from './cards';
import { openDatabase } from './database';
import { createProfile } from './profiles';
import { pickPronunciationItems } from './pronunciation';

function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  return { db, profileId: createProfile(db, 'Tester').id };
}

describe('pickPronunciationItems', () => {
  it('fills from the curriculum for a brand-new learner', () => {
    const { db, profileId } = setup();
    const items = pickPronunciationItems(db, profileId, null, 5);
    expect(items).toHaveLength(5);
    expect(new Set(items.map((i) => i.es)).size).toBe(5);
    expect(items.every((i) => i.en.length > 0)).toBe(true);
  });

  it('prefers words the learner has already met', () => {
    const { db, profileId } = setup();
    const met = getReviewQueue(db, profileId, 'A1', new Date()).map((c) => c.prompt);
    const items = pickPronunciationItems(db, profileId, 'A1', 5);
    expect(items.every((i) => met.includes(i.es))).toBe(true);
  });
});
