import { describe, expect, it } from 'vitest';
import { FxOptionItem } from '@flxgde/ui';
import { orderByOptions } from './multiselect.utils';

describe('orderByOptions', () => {
  it('sorts by option order (by dataKey), values without option last', () => {
    const items = [1, 2, 3].map((id) => ({ value: { id } }) as FxOptionItem);
    const value = [{ id: 9 }, { id: 3, x: 1 }, { id: 1 }];
    expect(orderByOptions(value, items, 'id')).toEqual([{ id: 1 }, { id: 3, x: 1 }, { id: 9 }]);
  });
});
