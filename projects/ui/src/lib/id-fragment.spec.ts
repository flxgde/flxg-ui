import { fxIdFragment } from './id-fragment';

describe('fxIdFragment', () => {
  it('keeps different values apart', () => {
    const values = [1, '1', 'a b', 'a_b', 'a_20b', 'a%20b'];
    expect(new Set(values.map(fxIdFragment)).size).toBe(values.length);
  });
});
