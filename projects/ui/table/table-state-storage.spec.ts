import { readTableState, writeTableState } from './table-state-storage';

describe('table state storage helpers', () => {
  afterEach(() => sessionStorage.clear());

  it('round-trips a state and ignores invalid content or a broken storage', () => {
    writeTableState(sessionStorage, 'k', { first: 5, sortField: 'a', sortOrder: 1 });
    expect(readTableState(sessionStorage, 'k')).toEqual({ first: 5, sortField: 'a', sortOrder: 1 });

    sessionStorage.setItem('k', '{broken');
    expect(readTableState(sessionStorage, 'k')).toBeUndefined();
    sessionStorage.setItem('k', '[1]');
    expect(readTableState(sessionStorage, 'k')).toBeUndefined();

    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('quota');
      },
    } as unknown as Storage;
    expect(readTableState(broken, 'k')).toBeUndefined();
    expect(() => writeTableState(broken, 'k', {})).not.toThrow();
    expect(() => writeTableState(undefined, 'k', {})).not.toThrow();
  });
});
