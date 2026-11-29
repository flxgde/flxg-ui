import { FxOptionItem } from './listbox.types';
import { indexOfActive } from './active-index';

const items = (...values: unknown[]) => values.map((value) => ({ value }) as FxOptionItem);

describe('indexOfActive', () => {
  it('keeps the old position while it holds an equal value (duplicates)', () => {
    const active = items('x')[0];
    expect(indexOfActive(items('x', 'y', 'x', 'z'), active, 2)).toBe(2);
    expect(indexOfActive(items('y', 'x'), active, 2)).toBe(1);
    expect(indexOfActive(items('y'), active, 0)).toBe(-1);
  });

  it('matches re-fetched objects by dataKey', () => {
    const active = items({ id: 2, name: 'B' })[0];
    const next = items({ id: 1, name: 'A' }, { id: 2, name: 'B (renamed)' });
    expect(indexOfActive(next, active, 0, 'id')).toBe(1);
    expect(indexOfActive(next, active, 0)).toBe(-1);
  });
});
