import { describe, expect, it } from 'vitest';
import { seedCurriculum } from '../curriculum/seed';
import { NEW_PER_DAY, getReviewQueue, introduceNewCards, submitAnswer } from './cards';
import { openDatabase } from './database';
import { createProfile } from './profiles';

const DAY1 = new Date('2026-01-10T09:00:00Z');
const later = (days: number) => new Date(DAY1.getTime() + days * 86_400_000);

function setup() {
  const db = openDatabase(':memory:');
  seedCurriculum(db);
  const profile = createProfile(db, 'Tester');
  return { db, profileId: profile.id };
}

describe('introduceNewCards', () => {
  it('adds at most NEW_PER_DAY new words per day, starting at A1', () => {
    const { db, profileId } = setup();
    expect(introduceNewCards(db, profileId, null, DAY1)).toBe(NEW_PER_DAY);
    expect(introduceNewCards(db, profileId, null, DAY1)).toBe(0);
    expect(introduceNewCards(db, profileId, null, later(1))).toBe(NEW_PER_DAY);
    const queue = getReviewQueue(db, profileId, null, DAY1);
    expect(queue.every((c) => c.level === 'A1')).toBe(true);
  });
});

describe('getReviewQueue', () => {
  it('returns new Spanish→English cards due now', () => {
    const { db, profileId } = setup();
    const queue = getReviewQueue(db, profileId, 'A1', DAY1);
    expect(queue).toHaveLength(NEW_PER_DAY);
    expect(queue[0]).toMatchObject({ direction: 'es-en', prompt: 'casa', isNew: true, gender: 'f' });
  });
});

describe('submitAnswer', () => {
  it('grades, schedules, and removes the card from today’s queue', () => {
    const { db, profileId } = setup();
    const [card] = getReviewQueue(db, profileId, 'A1', DAY1);
    const res = submitAnswer(db, profileId, card.cardId, 'house', DAY1, () => 0)!;
    expect(res.result).toBe('correct');
    expect(res.feedback).toBeTruthy();
    expect(res.nextDueAt > '2026-01-10 09:00:00').toBe(true);
    expect(getReviewQueue(db, profileId, 'A1', DAY1).some((c) => c.cardId === card.cardId)).toBe(false);
  });

  it('shows the primary answer when wrong and brings the card back tomorrow', () => {
    const { db, profileId } = setup();
    const [card] = getReviewQueue(db, profileId, 'A1', DAY1);
    const res = submitAnswer(db, profileId, card.cardId, 'dog', DAY1)!;
    expect(res.result).toBe('wrong');
    expect(res.expected).toBe('house');
    expect(getReviewQueue(db, profileId, 'A1', later(1)).some((c) => c.cardId === card.cardId)).toBe(true);
  });

  it('unlocks the English→Spanish card after two successful reviews', () => {
    const { db, profileId } = setup();
    const [card] = getReviewQueue(db, profileId, 'A1', DAY1);
    submitAnswer(db, profileId, card.cardId, 'house', DAY1);
    submitAnswer(db, profileId, card.cardId, 'house', later(1));
    const reverse = getReviewQueue(db, profileId, 'A1', later(1)).find(
      (c) => c.direction === 'en-es' && c.prompt === 'house',
    );
    expect(reverse).toBeDefined();
    expect(submitAnswer(db, profileId, reverse!.cardId, 'la casa', later(1))!.result).toBe('correct');
  });

  it('returns null for another profile’s card', () => {
    const { db, profileId } = setup();
    const other = createProfile(db, 'Other');
    const [card] = getReviewQueue(db, profileId, 'A1', DAY1);
    expect(submitAnswer(db, other.id, card.cardId, 'house', DAY1)).toBeNull();
  });
});
