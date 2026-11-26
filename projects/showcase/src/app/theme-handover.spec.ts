import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { FxConfirm } from '@flxg/ui/confirm';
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

  beforeEach(() => {
    stubStorage();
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
    vi.unstubAllGlobals();
  });

  it('turns preset, accent and radius into designer state and resets accent and radius in the menu', async () => {
    const theme = TestBed.inject(ThemeService);
    const overrides = TestBed.inject(ScThemeOverrides);
    theme.preset.set('Relief');
    theme.primary.set('Green');
    theme.radius.set(10);
    theme.dark.set(true);

    expect(await TestBed.inject(ThemeHandover).customize()).toBe(true);

    expect(overrides.preset()).toBe('Relief');
    expect(overrides.mode()).toBe('dark');
    expect(overrides.light()).toMatchObject({ '--fx-radius': '10px', '--fx-radius-lg': '20px' });
    expect(overrides.light()['--fx-primary']).toContain('0.53');
    expect(overrides.dark()['--fx-primary']).toContain('0.72');
    expect(theme.primary()).toBe('Default');
    expect(theme.radius()).toBeNull();
    expect(confirm).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/theme-designer');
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
