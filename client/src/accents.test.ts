import { describe, expect, it } from 'vitest';
import { insertAt } from './accents';

describe('insertAt', () => {
  it('inserts at the caret', () => {
    expect(insertAt('maa', 2, 2, 'ñ')).toEqual({ value: 'maña', caret: 3 });
  });

  it('replaces a selection', () => {
    expect(insertAt('dia', 1, 2, 'í')).toEqual({ value: 'día', caret: 2 });
  });

  it('appends at the end', () => {
    expect(insertAt('', 0, 0, '¿')).toEqual({ value: '¿', caret: 1 });
  });
});
