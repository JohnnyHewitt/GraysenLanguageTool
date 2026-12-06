import { describe, expect, it } from 'vitest';
import { MIN_EASE, NEW_CARD, schedule } from './srs';

describe('schedule (SM-2)', () => {
  it('follows 1 → 6 → interval × ease for perfect recalls', () => {
    const first = schedule(NEW_CARD, 5);
    expect(first).toMatchObject({ intervalDays: 1, repetitions: 1 });
    const second = schedule(first, 5);
    expect(second).toMatchObject({ intervalDays: 6, repetitions: 2 });
    const third = schedule(second, 5);
    expect(third.intervalDays).toBe(Math.round(6 * second.ease));
    expect(third.repetitions).toBe(3);
  });

  it('raises ease on perfect answers and lowers it on hesitant ones', () => {
    expect(schedule(NEW_CARD, 5).ease).toBeCloseTo(2.6);
    expect(schedule(NEW_CARD, 4).ease).toBeCloseTo(2.5);
    expect(schedule(NEW_CARD, 3).ease).toBeCloseTo(2.36);
  });

  it('resets repetitions and reviews again tomorrow after a miss', () => {
    const learned = { ease: 2.5, intervalDays: 15, repetitions: 4 };
    expect(schedule(learned, 1)).toMatchObject({ intervalDays: 1, repetitions: 0 });
  });

  it('never drops ease below the minimum', () => {
    let state = NEW_CARD;
    for (let i = 0; i < 20; i++) state = schedule(state, 0);
    expect(state.ease).toBe(MIN_EASE);
  });
});
