import { TestBed } from '@angular/core/testing';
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
    expect(styleText()).toMatch(/:root,[\s\S]*\{[^}]*--fx-primary: red/);
    expect(styleText()).toMatch(/\.dark,[\s\S]*\{[^}]*--fx-bg: black/);

    overrides.reset('light', '--fx-primary');
    expect(styleText()).not.toContain('--fx-primary');
    overrides.resetAll();
    expect(styleText()).toBeNull();
    expect(localStorage.getItem('fx-theme-designer')).toBeNull();
  });

  it('applies stored overrides when the service is created', () => {
    localStorage.setItem(
      'fx-theme-designer',
      JSON.stringify({ light: { '--fx-radius': '0' }, dark: {} }),
    );
    const overrides = TestBed.inject(ScThemeOverrides);
    expect(overrides.light()).toEqual({ '--fx-radius': '0' });
    expect(styleText()).toContain('--fx-radius: 0');
  });
});
