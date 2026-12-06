import { defaultGlobalFields, filterRows, isFilterActive, matchesFilter } from './table-filter';

describe('table filter matching', () => {
  it('treats only empty values as no filter (false and 0 are filters)', () => {
    expect([null, undefined, '', '  ', []].map((v) => isFilterActive(v))).toEqual([
      false,
      false,
      false,
      false,
      false,
    ]);
    expect([false, 0, 'a', [1]].map((v) => isFilterActive(v))).toEqual([true, true, true, true]);
  });

  it('contains ignores case; equals is deep and dataKey aware; in matches any entry', () => {
    expect(matchesFilter('Berlin', ' BER', { filter: 'text' })).toBe(true);
    expect(matchesFilter(null, 'x', { filter: 'text' })).toBe(false);

    const owner = { id: 1, name: 'Ada' };
    expect(matchesFilter(owner, { id: 1, name: 'Ada' }, { matchMode: 'equals' })).toBe(true);
    expect(matchesFilter(owner, { id: 1, name: 'stale' }, { matchMode: 'equals' })).toBe(false);
    expect(
      matchesFilter(owner, { id: 1, name: 'stale' }, { matchMode: 'equals', dataKey: 'id' }),
    ).toBe(true);

    const roles = [{ id: 2 }, { id: 3 }];
    expect(matchesFilter({ id: 3 }, roles, { matchMode: 'in', dataKey: 'id' })).toBe(true);
    expect(matchesFilter({ id: 1 }, roles, { matchMode: 'in', dataKey: 'id' })).toBe(false);
    expect(matchesFilter('a', 'a', { matchMode: 'in' })).toBe(true); // not an array: inactive
    expect(isFilterActive('a', { matchMode: 'in' })).toBe(false);

    expect(
      matchesFilter(5, 3, { matchMode: 'equals', filterFn: (value, filter) => value > filter }),
    ).toBe(true);
  });

  it('combines column filters (all must match) with the global filter (any field)', () => {
    const rows = [
      { name: 'Ada', city: 'London', active: true },
      { name: 'Alan', city: 'Wilmslow', active: false },
      { name: 'Grace', city: 'New York', active: true },
    ];
    const columns = [
      { field: 'name', filter: 'text' as const },
      { field: 'city' },
      { field: 'active', filter: 'boolean' as const },
    ];
    const names = (result: readonly { name: string }[]) => result.map((row) => row.name);

    expect(
      names(filterRows(rows, columns, { name: 'a', active: true }, undefined, undefined)),
    ).toEqual(['Ada', 'Grace']);
    expect(names(filterRows(rows, columns, { active: false }, undefined, undefined))).toEqual([
      'Alan',
    ]);
    expect(names(filterRows(rows, columns, undefined, 'WIL', undefined))).toEqual(['Alan']);
    expect(names(filterRows(rows, columns, undefined, 'wil', ['name']))).toEqual([]);
    expect(filterRows(rows, columns, {}, '  ', undefined)).toBe(rows);
  });

  it('matches object values (Dates) through columns or globalFilterFields, skips them without both', () => {
    const rows = [
      { name: 'Ada', joined: new Date(2019, 5, 1) },
      { name: 'Alan', joined: new Date(2023, 5, 1) },
    ];
    const columns = [{ field: 'name' }, { field: 'joined' }];
    const defaults = defaultGlobalFields(columns);

    expect(filterRows(rows, columns, undefined, '2023', defaults)).toEqual([rows[1]]);
    expect(filterRows(rows, [], undefined, '2019', ['joined'])).toEqual([rows[0]]);
    expect(filterRows(rows, [], undefined, '2019', undefined)).toEqual([]);
  });
});
