import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FxConfirm } from '@flxgde/ui/confirm';
import { ScThemeOverrides } from './pages/theme-designer/theme-overrides';
import { ThemeHandover } from './theme-handover';
import { ThemeService } from './theme.service';

/** The test environment has no usable `localStorage`. */
function stubStorage() {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  });
}

describe('ThemeHandover', () => {
  const navigate = vi.fn(() => Promise.resolve(true));
  const confirm = vi.fn(() => Promise.resolve(true));

  let styles: Set<Element>;

  beforeEach(() => {
    stubStorage();
    styles = new Set(document.head.querySelectorAll('style'));
    navigate.mockClear();
    confirm.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { navigateByUrl: navigate } },
        { provide: FxConfirm, useValue: { confirm } },
      ],
    });
  });
  afterEach(() => {
    document.getElementById('fx-theme-designer')?.remove();
    document.documentElement.removeAttribute('style');
    document.documentElement.removeAttribute('data-fx-theme');
    document.documentElement.classList.remove('dark');
    document.head.querySelectorAll('style').forEach((s) => !styles.has(s) && s.remove());
    vi.unstubAllGlobals();
  });

  it('turns preset, accent and radius into designer state and resets accent and radius in the menu', async () => {
    const theme = TestBed.inject(ThemeService);
    const overrides = TestBed.inject(ScThemeOverrides);
    theme.preset.set('Relief');
    theme.primary.set('Green');
    theme.radius.set(10);
    theme.dark.set(true);
    overrides.setPreset('Relief');

    expect(await TestBed.inject(ThemeHandover).customize()).toBe(true);

    expect(overrides.preset()).toBe('Relief');
    expect(overrides.mode()).toBe('dark');
    expect(overrides.shared()).toMatchObject({ '--fx-radius': '10px', '--fx-radius-lg': '20px' });
    expect(overrides.light()['--fx-radius']).toBeUndefined();
    expect(overrides.light()['--fx-primary']).toContain('0.44');
    expect(overrides.dark()['--fx-primary']).toContain('0.8');
    expect(theme.primary()).toBe('Amber');
    expect(theme.radius()).toBeNull();
    expect(confirm).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/theme-designer');
  });

  it('asks before replacing a different base preset, even without edited tokens', async () => {
    TestBed.inject(ScThemeOverrides).setPreset('Sharp');
    TestBed.inject(ThemeService).preset.set('Relief');

    expect(await TestBed.inject(ThemeHandover).customize()).toBe(true);

    expect(confirm).toHaveBeenCalledOnce();
    expect(TestBed.inject(ScThemeOverrides).preset()).toBe('Relief');
  });

  it('keeps the existing overrides when the replacement is declined', async () => {
    const overrides = TestBed.inject(ScThemeOverrides);
    overrides.set('light', '--fx-bg', 'white');
    confirm.mockResolvedValueOnce(false);
    const theme = TestBed.inject(ThemeService);
    theme.primary.set('Red');

    expect(await TestBed.inject(ThemeHandover).customize()).toBe(false);

    expect(overrides.light()).toEqual({ '--fx-bg': 'white' });
    expect(theme.primary()).toBe('Red');
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('ThemeService menu choices', () => {
  beforeEach(() => {
    stubStorage();
  });
  afterEach(() => {
    document.getElementById('fx-theme-designer')?.remove();
    document.documentElement.removeAttribute('style');
    document.documentElement.removeAttribute('data-fx-theme');
    document.documentElement.classList.remove('dark');
    vi.unstubAllGlobals();
  });

  it('choosing an accent removes the designer primary overrides but keeps other tokens', () => {
    const overrides = TestBed.inject(ScThemeOverrides);
    overrides.set('light', '--fx-primary', 'green');
    overrides.set('dark', '--fx-primary-text', 'green');
    overrides.set('light', '--fx-bg', 'white');
    overrides.set('shared', '--fx-radius', '3px');
    const theme = TestBed.inject(ThemeService);

    theme.chooseAccent('Red');

    expect(theme.primary()).toBe('Red');
    expect(overrides.light()).toEqual({ '--fx-bg': 'white' });
    expect(overrides.shared()).toEqual({ '--fx-radius': '3px' });
    expect(overrides.dark()).toEqual({});
  });

  it('choosing a preset selects its own accent: Amber for Relief, Blue otherwise', () => {
    const theme = TestBed.inject(ThemeService);

    theme.choosePreset('Relief');
    expect(theme.primary()).toBe('Amber');

    theme.chooseAccent('Blue');
    expect(theme.primary()).toBe('Blue');

    theme.choosePreset('Soft');
    expect(theme.primary()).toBe('Blue');
  });

  it('writes no accent override for the preset own accent, only for another one', () => {
    const css = () =>
      [...document.head.querySelectorAll('style')].some((s) =>
        s.textContent?.includes('--fx-primary:'),
      );
    const theme = TestBed.inject(ThemeService);

    theme.choosePreset('Relief');
    TestBed.tick();
    expect(css()).toBe(false);

    theme.chooseAccent('Blue');
    TestBed.tick();
    expect(css()).toBe(true);
  });

  it('changing the radius removes the designer radius overrides only', () => {
    const overrides = TestBed.inject(ScThemeOverrides);
    overrides.set('shared', '--fx-radius-lg', '9px');
    overrides.set('dark', '--fx-primary', 'green');
    const theme = TestBed.inject(ThemeService);

    theme.chooseRadius(8);

    expect(theme.radius()).toBe(8);
    expect(overrides.shared()).toEqual({});
    expect(overrides.dark()).toEqual({ '--fx-primary': 'green' });
  });

  it('resetting from the menu clears all overrides and syncs the designer preset', () => {
    const overrides = TestBed.inject(ScThemeOverrides);
    overrides.setPreset('Sharp');
    overrides.set('light', '--fx-bg', 'white');
    TestBed.inject(ThemeService).preset.set('Relief');

    overrides.resetAll(TestBed.inject(ThemeService).preset());

    expect(overrides.count()).toBe(0);
    expect(overrides.preset()).toBe('Relief');
  });
});
