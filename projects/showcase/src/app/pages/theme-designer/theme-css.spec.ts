import { themeCss } from './theme-css';
import { isSafeValue } from './theme-validate';

describe('themeCss', () => {
  it('keeps light overrides away from a dark root and adds !important only for the live variant', () => {
    const light = { '--fx-bg': 'white' };
    const dark = { '--fx-bg': 'black' };
    const exported = themeCss(light, dark);
    expect(exported).toContain(":root:not(.dark, [data-theme='dark'])");
    expect(exported).toContain('.light');
    expect(exported).toMatch(/\.dark,[\s\S]*--fx-bg: black;/);
    expect(exported).not.toContain('!important');
    expect(themeCss(light, dark, true)).toContain('--fx-bg: white !important;');
  });
});

describe('isSafeValue', () => {
  it('rejects unbalanced brackets and ways out of the declaration', () => {
    expect(isSafeValue('oklch(0.5 0.2 262)')).toBe(true);
    expect(isSafeValue('oklch(0.5 0.2 262')).toBe(false);
    expect(isSafeValue('red; } body { display: none')).toBe(false);
  });
});
