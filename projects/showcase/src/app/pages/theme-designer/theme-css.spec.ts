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
    expect(themeCss(light, dark, {}, true)).toContain('--fx-bg: white !important;');
  });
});

describe('themeCss shared overrides', () => {
  it('puts shared tokens into one block that applies to light and dark, before the mode blocks', () => {
    const css = themeCss({ '--fx-bg': 'white' }, {}, { '--fx-radius': '0' });
    const shared = css.split('\n\n')[0];
    expect(shared).toContain('--fx-radius: 0;');
    expect(shared).toMatch(/:root,[\s\S]*\.light,[\s\S]*\.dark,[\s\S]*\{/);
    expect(shared).not.toContain(':not(');
    const motion = themeCss({}, {}, { '--fx-duration': '1s' });
    expect(motion).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*--fx-duration: 0ms;/);
    expect(css).not.toContain('prefers-reduced-motion');
    expect(css.indexOf('--fx-bg')).toBeGreaterThan(css.indexOf('--fx-radius'));
  });
});

describe('isSafeValue', () => {
  it('rejects unbalanced brackets and ways out of the declaration', () => {
    expect(isSafeValue('oklch(0.5 0.2 262)')).toBe(true);
    expect(isSafeValue('oklch(0.5 0.2 262')).toBe(false);
    expect(isSafeValue('red; } body { display: none')).toBe(false);
  });
});
