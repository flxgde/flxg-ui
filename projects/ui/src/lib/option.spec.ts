import { describe, expect, it } from 'vitest';
import { filterOptions, fxEquals, optionDisabled, optionLabel, optionValue } from './option';

describe('option accessors', () => {
  const city = { name: 'Berlin', address: { city: 'Berlin DE' }, id: 1, off: true };

  it('reads label, value and disabled via key, dot path, function and defaults', () => {
    expect(optionLabel(city, { optionLabel: 'name' })).toBe('Berlin');
    expect(optionLabel(city, { optionLabel: 'address.city' })).toBe('Berlin DE');
    expect(optionLabel(city, { optionLabel: (c) => c.name.toUpperCase() })).toBe('BERLIN');
    expect(optionLabel({ label: 'X' }, {})).toBe('X');
    expect(optionLabel(42, {})).toBe('42');
    expect(optionValue(city, { optionValue: 'id' })).toBe(1);
    expect(optionValue(city, { optionValue: (c) => c.id + 1 })).toBe(2);
    expect(optionValue(city, {})).toBe(city);
    expect(optionDisabled(city, { optionDisabled: 'off' })).toBe(true);
    expect(optionDisabled({ disabled: true }, {})).toBe(true);
    expect(optionDisabled('a', {})).toBe(false);
  });

  it('treats objects with a value property as SelectItem only without optionLabel', () => {
    const item = { label: 'A', value: 'a' };
    expect(optionValue(item, {})).toBe('a');
    expect(optionValue(item, { optionLabel: 'label' })).toBe(item);
  });
});

describe('fxEquals', () => {
  it('compares deeply, or by dataKey', () => {
    expect(fxEquals({ a: [1, { b: new Date(5) }] }, { a: [1, { b: new Date(5) }] })).toBe(true);
    expect(fxEquals({ a: 1 }, { a: 2 })).toBe(false);
    expect(fxEquals({ id: 1, x: 1 }, { id: 1, x: 2 }, 'id')).toBe(true);
    expect(fxEquals({ id: 1 }, { id: 2 }, 'id')).toBe(false);
  });
});

describe('filterOptions', () => {
  const options = [
    { label: 'Äpfel', code: 'AP' },
    { label: 'Birnen', code: 'BI' },
  ];

  it('matches label by default, filterBy fields and ignores case', () => {
    expect(filterOptions(options, 'bir', undefined, {})).toEqual([options[1]]);
    expect(filterOptions(options, 'ap', 'code', {})).toEqual([options[0]]);
    expect(filterOptions(options, 'xx', 'label, code', {})).toEqual([]);
    expect(filterOptions(options, 'ä', undefined, {}, 'de')).toEqual([options[0]]);
    expect(filterOptions(options, '  ', undefined, {})).toEqual(options);
  });
});
