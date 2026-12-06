import { describe, expect, it } from 'vitest';
import { isPlacementDone, nextPlacementLevel, placementResult, PLACEMENT_LENGTH, type PlacementAnswer } from './placement';

describe('nextPlacementLevel', () => {
  it('steps up and down within bounds', () => {
    expect(nextPlacementLevel('A1', true)).toBe('A2');
    expect(nextPlacementLevel('B2', true)).toBe('B2');
    expect(nextPlacementLevel('B1', false)).toBe('A2');
    expect(nextPlacementLevel('A1', false)).toBe('A1');
  });
});

describe('placementResult', () => {
  const answers = (...pairs: [PlacementAnswer['level'], boolean][]) =>
    pairs.map(([level, correct]) => ({ level, correct }));

  it('defaults to A1', () => {
    expect(placementResult([])).toBe('A1');
    expect(placementResult(answers(['A1', false], ['A1', false]))).toBe('A1');
  });

  it('places at the highest level passed with enough answers', () => {
    const result = placementResult(
      answers(['A1', true], ['A1', true], ['A2', true], ['A2', true], ['A2', false], ['B1', false], ['B1', false]),
    );
    expect(result).toBe('A2');
  });

  it('ignores a level with a single lucky answer', () => {
    expect(placementResult(answers(['A1', true], ['A1', true], ['B2', true]))).toBe('A1');
  });

  it('reaches B2 for a strong learner', () => {
    expect(placementResult(answers(['B2', true], ['B2', true], ['B2', false], ['B2', true]))).toBe('B2');
  });
});

describe('isPlacementDone', () => {
  it('finishes after the fixed length', () => {
    expect(isPlacementDone(new Array(PLACEMENT_LENGTH - 1).fill({ level: 'A1', correct: true }))).toBe(false);
    expect(isPlacementDone(new Array(PLACEMENT_LENGTH).fill({ level: 'A1', correct: true }))).toBe(true);
  });
});
