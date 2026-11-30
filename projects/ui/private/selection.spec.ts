import { describe, expect, it } from 'vitest';
import { isSelected, toggleValue } from './selection';

describe('selection', () => {
  it('derives selection from the value', () => {
    expect(isSelected({ id: 1 }, { id: 1 }, false)).toBe(true);
    expect(isSelected(null, null, false)).toBe(false);
    expect(isSelected([{ id: 1 }], { id: 1 }, true)).toBe(true);
    expect(toggleValue(null, 1)).toEqual([1]);
    expect(toggleValue([1, 2], 1)).toEqual([2]);
  });
});
