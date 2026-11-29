import { fxFormat } from './format';

describe('fxFormat', () => {
  it('fills positional and named placeholders and keeps unknown ones', () => {
    expect(fxFormat('{0} of {1}, {0}', ['a', 2])).toBe('a of 2, a');
    expect(fxFormat('{first}-{last} {x}', { first: 1, last: 5 })).toBe('1-5 {x}');
    expect(fxFormat('{length}', ['a'])).toBe('{length}');
  });
});
