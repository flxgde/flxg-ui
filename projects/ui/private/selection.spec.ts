import { describe, expect, it } from 'vitest';
import { isSelected, selectedLookup, toggleValue } from './selection';

describe('selection', () => {
  it('derives selection from the value', () => {
    expect(isSelected({ id: 1 }, { id: 1 }, false)).toBe(true);
    expect(isSelected(null, null, false)).toBe(false);
    expect(isSelected([{ id: 1 }], { id: 1 }, true)).toBe(true);
    expect(toggleValue(null, 1)).toEqual([1]);
    expect(toggleValue([1, 2], 1)).toEqual([2]);
  });

  it('looks up selected values like fxEquals', () => {
    const byKey = selectedLookup([{ id: 1, n: 'a' }, 3], 'id');
    expect(byKey({ id: 1, n: 'b' })).toBe(true);
    expect(byKey({ id: 2 })).toBe(false);
    expect(byKey(3)).toBe(true);
    const deep = selectedLookup([{ a: [1] }, 'x']);
    expect(deep({ a: [1] })).toBe(true);
    expect(deep({ a: [2] })).toBe(false);
    expect(deep('y')).toBe(false);
    expect(selectedLookup(null)(1)).toBe(false);
    expect(selectedLookup(5)(5)).toBe(false); // no array: nothing selected, no throw
  });
});
