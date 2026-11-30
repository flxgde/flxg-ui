import { getPath } from './path';

describe('getPath', () => {
  it('reads nested values and returns undefined for missing steps', () => {
    expect(getPath({ a: { b: 1 } }, 'a.b')).toBe(1);
    expect(getPath({ a: null }, 'a.b')).toBeUndefined();
    expect(getPath(undefined, 'a')).toBeUndefined();
  });
});
