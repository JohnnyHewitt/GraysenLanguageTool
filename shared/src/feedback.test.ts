import { describe, expect, it } from 'vitest';
import { FEEDBACK, pickFeedback, sessionMessage } from './feedback';

describe('pickFeedback', () => {
  it('returns a message for the result', () => {
    expect(FEEDBACK.correct).toContain(pickFeedback('correct', () => 0));
    expect(FEEDBACK.wrong).toContain(pickFeedback('wrong', () => 0.999));
  });
});

describe('sessionMessage', () => {
  it('stays encouraging at every accuracy', () => {
    for (const accuracy of [0, 0.3, 0.5, 0.8, 1]) {
      expect(sessionMessage(accuracy)).toMatch(/¡/);
    }
  });
});
