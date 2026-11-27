import { TestBed } from '@angular/core/testing';
import { themeCss } from './theme-css';
import { ScThemeOverrides } from './theme-overrides';

const styleText = () => document.getElementById('fx-theme-designer')?.textContent ?? null;

/** The test environment has no usable `localStorage`. */
function stubStorage() {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
}

describe('ScThemeOverrides', () => {
  beforeEach(stubStorage);
  afterEach(() => {
    document.getElementById('fx-theme-designer')?.remove();
    vi.unstubAllGlobals();
  });

  it('writes the overrides into one style element per mode and removes them on reset', () => {
    const overrides = TestBed.inject(ScThemeOverrides);
    expect(styleText()).toBeNull();

    overrides.set('light', '--fx-primary', 'red');
    overrides.set('dark', '--fx-bg', 'black');
    expect(styleText()).toMatch(/:root:not\(.*\)[\s\S]*\{[^}]*--fx-primary: red/);
    expect(styleText()).toMatch(/\.dark,[\s\S]*\{[^}]*--fx-bg: black/);

    overrides.reset('light', '--fx-primary');
    expect(styleText()).not.toContain('--fx-primary');
    overrides.resetAll();
    expect(styleText()).toBeNull();
    expect(localStorage.getItem('fx-theme-designer')).toBeNull();
  });

  it('pins an optional token into the style and export CSS and clears it again', () => {
    const overrides = TestBed.inject(ScThemeOverrides);

    overrides.set('light', '--fx-primary-text', 'navy');
    overrides.set('shared', '--fx-button-radius', '999px');
    expect(styleText()).toMatch(/--fx-primary-text: navy/);
    expect(styleText()).toMatch(/--fx-button-radius: 999px/);
    expect(themeCss(overrides.light(), overrides.dark(), overrides.shared())).toContain(
      '--fx-button-radius: 999px;',
    );

    overrides.reset('light', '--fx-primary-text');
    overrides.reset('shared', '--fx-button-radius');
    expect(styleText()).toBeNull();
  });

  it('applies stored overrides when the service is created', () => {
    localStorage.setItem(
      'fx-theme-designer',
      JSON.stringify({ light: { '--fx-bg': 'white' }, dark: {}, shared: { '--fx-radius': '0' } }),
    );
    const overrides = TestBed.inject(ScThemeOverrides);
    expect(overrides.shared()).toEqual({ '--fx-radius': '0' });
    expect(styleText()).toContain('--fx-radius: 0');
  });

  it('moves shared tokens of data stored per mode into the shared set (light wins over dark)', () => {
    localStorage.setItem(
      'fx-theme-designer',
      JSON.stringify({
        light: { '--fx-radius': '0', '--fx-bg': 'white' },
        dark: { '--fx-radius': '9px', '--fx-duration': '1s', '--fx-bg': 'black' },
      }),
    );
    const overrides = TestBed.inject(ScThemeOverrides);
    expect(overrides.shared()).toEqual({ '--fx-radius': '0', '--fx-duration': '1s' });
    expect(overrides.light()).toEqual({ '--fx-bg': 'white' });
    expect(overrides.dark()).toEqual({ '--fx-bg': 'black' });
  });

  it('loads data stored before presets existed with the Default base preset and round-trips a preset', () => {
    localStorage.setItem(
      'fx-theme-designer',
      JSON.stringify({ light: { '--fx-fg': 'black' }, dark: {} }),
    );
    const overrides = TestBed.inject(ScThemeOverrides);
    expect(overrides.preset()).toBe('Default');

    overrides.resetAll();
    overrides.setPreset('Soft');
    expect(JSON.parse(localStorage.getItem('fx-theme-designer') ?? 'null')).toMatchObject({
      preset: 'Soft',
    });
    TestBed.resetTestingModule();
    expect(TestBed.inject(ScThemeOverrides).preset()).toBe('Soft');
  });

  it('ignores stored data that is not a plain object of safe string values', () => {
    localStorage.setItem(
      'fx-theme-designer',
      JSON.stringify({
        light: { '--fx-primary': 5, color: 'red', '--fx-bg': 'x; } *{', '--fx-fg': 'black' },
        dark: ['--fx-bg'],
      }),
    );
    const overrides = TestBed.inject(ScThemeOverrides);
    expect(overrides.light()).toEqual({ '--fx-fg': 'black' });
    expect(overrides.dark()).toEqual({});
  });
});
