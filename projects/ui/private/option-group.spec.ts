import { describe, expect, it } from 'vitest';
import { groupChildren, groupLabel } from './option-group';

describe('option groups', () => {
  it('reads label and children with defaults and custom keys', () => {
    expect(groupLabel({ label: 'G', items: [1] }, {})).toBe('G');
    expect(groupChildren({ label: 'G', items: [1] }, {})).toEqual([1]);
    expect(groupLabel({ name: 'N', kids: [2] }, { optionGroupLabel: 'name' })).toBe('N');
    expect(groupChildren({ kids: [2] }, { optionGroupChildren: 'kids' })).toEqual([2]);
    expect(groupChildren({}, {})).toEqual([]);
  });
});
