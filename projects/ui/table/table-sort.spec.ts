import { FxSortMeta, nextSortMeta, sortRows } from './table-sort';

const collator = new Intl.Collator('en');
interface Row {
  v?: unknown;
  k?: number;
  id?: string;
  g?: string;
  n?: number;
  a?: { b: number } | null;
}
const sort = (rows: Row[], ...meta: FxSortMeta[]) => sortRows(rows, meta, collator);
const asc = (field: string): FxSortMeta => ({ field, order: 1 });
const desc = (field: string): FxSortMeta => ({ field, order: -1 });

describe('sortRows', () => {
  it('sorts numbers numerically, strings by locale, dates and booleans by value', () => {
    const n = [{ v: 10 }, { v: 9 }, { v: 100 }];
    expect(sort(n, asc('v')).map((r) => r.v)).toEqual([9, 10, 100]);
    const s = [{ v: 'b' }, { v: 'A' }, { v: 'a' }, { v: 'B' }];
    expect(sort(s, asc('v')).map((r) => r.v)).toEqual(['a', 'A', 'b', 'B']);
    const d = [{ v: new Date(2024, 5, 1) }, { v: new Date(2023, 0, 1) }];
    expect(sort(d, asc('v'))[0]).toBe(d[1]);
    const b = [{ v: true }, { v: false }];
    expect(sort(b, asc('v'))[0]).toBe(b[1]);
  });

  it('uses the given locale for strings', () => {
    const rows = [{ v: 'z' }, { v: 'ä' }, { v: 'a' }];
    const values = (locale: string) =>
      sortRows(rows, [asc('v')], new Intl.Collator(locale)).map((r) => r.v);
    expect(values('de')).toEqual(['a', 'ä', 'z']);
    expect(values('sv')).toEqual(['a', 'z', 'ä']);
  });

  it('sorts empty values first when ascending and last when descending, like PrimeNG', () => {
    const rows = [{ v: 2 }, { v: null }, { v: 3 }, {}, { v: NaN }, { v: 1 }];
    const values = (...meta: FxSortMeta[]) => sort(rows, ...meta).map((r) => r.v);
    expect(values(asc('v'))).toEqual([null, undefined, NaN, 1, 2, 3]);
    expect(values(desc('v'))).toEqual([3, 2, 1, null, undefined, NaN]);
  });

  it('with emptyLast, empty values are last in both directions', () => {
    const rows = [{ v: 2 }, { v: null }, { v: 3 }, {}, { v: NaN }, { v: 1 }];
    const values = (...meta: FxSortMeta[]) => sortRows(rows, meta, collator, true).map((r) => r.v);
    expect(values(asc('v'))).toEqual([1, 2, 3, null, undefined, NaN]);
    expect(values(desc('v'))).toEqual([3, 2, 1, null, undefined, NaN]);
  });

  it('treats invalid dates as empty and compares bigint numerically', () => {
    const dates = [{ v: new Date(2024, 0, 1) }, { v: new Date(NaN) }, { v: new Date(2023, 0, 1) }];
    const sorted = sort(dates, desc('v'));
    expect(sorted[0]).toBe(dates[0]);
    expect(sorted[2]).toBe(dates[1]);
    const big = [{ v: 10n }, { v: 9n }, { v: 100n }];
    expect(sort(big, asc('v')).map((r) => r.v)).toEqual([9n, 10n, 100n]);
  });

  it('is stable: equal keys keep their original order, also when descending', () => {
    const rows = [
      { k: 1, id: 'a' },
      { k: 0, id: 'b' },
      { k: 1, id: 'c' },
      { k: 0, id: 'd' },
    ];
    const ids = (meta: FxSortMeta) => sort(rows, meta).map((r) => r.id);
    expect(ids(asc('k'))).toEqual(['b', 'd', 'a', 'c']);
    expect(ids(desc('k'))).toEqual(['a', 'c', 'b', 'd']);
  });

  it('breaks ties with the next sort column and does not mutate the input', () => {
    const rows = [
      { g: 'x', n: 2 },
      { g: 'y', n: 1 },
      { g: 'x', n: 3 },
      { g: 'x', n: 1 },
    ];
    const copy = [...rows];
    const out = sort(rows, asc('g'), desc('n')).map((r) => `${r.g}${r.n}`);
    expect(out).toEqual(['x3', 'x2', 'x1', 'y1']);
    expect(rows).toEqual(copy);
    expect(sort(rows, desc('g'), asc('n')).map((r) => `${r.g}${r.n}`)).toEqual([
      'y1',
      'x1',
      'x2',
      'x3',
    ]);
  });

  it('reads dotted fields and tolerates missing parents', () => {
    const rows = [{ a: { b: 2 } }, { a: null }, { a: { b: 1 } }];
    expect(sort(rows, asc('a.b')).map((r) => r.a?.b ?? null)).toEqual([null, 1, 2]);
  });
});

describe('nextSortMeta', () => {
  const plain = { additive: false, removable: false };

  it('cycles ascending, descending, then ascending again or none when removable', () => {
    let meta = nextSortMeta([], 'a', plain);
    expect(meta).toEqual([asc('a')]);
    meta = nextSortMeta(meta, 'a', plain);
    expect(meta).toEqual([desc('a')]);
    expect(nextSortMeta(meta, 'a', plain)).toEqual([asc('a')]);
    expect(nextSortMeta(meta, 'a', { ...plain, removable: true })).toEqual([]);
  });

  it('a plain click replaces a multi sort, an additive click extends and cycles it', () => {
    const current = [asc('a'), desc('b')];
    expect(nextSortMeta(current, 'c', plain)).toEqual([asc('c')]);
    const additive = { additive: true, removable: true };
    expect(nextSortMeta(current, 'c', additive)).toEqual([asc('a'), desc('b'), asc('c')]);
    expect(nextSortMeta(current, 'a', additive)).toEqual([desc('a'), desc('b')]);
    expect(nextSortMeta(current, 'b', additive)).toEqual([asc('a')]);
  });
});
