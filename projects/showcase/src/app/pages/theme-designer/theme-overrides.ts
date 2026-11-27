import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { THEME_PRESETS, ThemePreset } from '../../theme-presets';
import { ThemeMode, ThemeOverrides, ThemeScope, themeCss } from './theme-css';
import { isSharedToken } from './theme-tokens';
import { isSafeValue } from './theme-validate';

const STORAGE_KEY = 'fx-theme-designer';
const STYLE_ID = 'fx-theme-designer';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Keeps only `--fx-*` tokens with safe string values; anything else in the stored data is ignored. */
function sanitize(value: unknown): ThemeOverrides {
  const result: ThemeOverrides = {};
  if (!isRecord(value)) return result;
  for (const [name, css] of Object.entries(value)) {
    if (/^--fx-[\w-]+$/.test(name) && typeof css === 'string' && css && isSafeValue(css)) {
      result[name] = css;
    }
  }
  return result;
}

/**
 * Showcase-only: the token overrides of the theme designer. They live in one `<style id="fx-theme-designer">`
 * element in the head (so every page shows them) and in `localStorage` (so a reload keeps them).
 */
@Injectable({ providedIn: 'root' })
export class ScThemeOverrides {
  private readonly document = inject(DOCUMENT);
  private style: HTMLStyleElement | null = null;

  readonly light = signal<ThemeOverrides>({});
  readonly dark = signal<ThemeOverrides>({});
  /** Mode-independent tokens (radius, sizes, motion, typography hooks): one set for both modes. */
  readonly shared = signal<ThemeOverrides>({});
  readonly changed = computed(() => this.count() > 0);
  /** Base preset of the designer: scopes the previews and token placeholders and heads the export. */
  readonly preset = signal<ThemePreset>(THEME_PRESETS[0]);
  /** Mode tab (Light / Dark) shown by the designer page. */
  readonly mode = signal<ThemeMode>('light');

  constructor() {
    this.load();
    this.apply();
  }

  /** Replaces all overrides and the base preset at once (hand-over from the Theme menu). */
  replaceAll(
    preset: ThemePreset,
    light: ThemeOverrides,
    dark: ThemeOverrides,
    shared: ThemeOverrides = {},
  ): void {
    this.preset.set(preset);
    this.light.set(light);
    this.dark.set(dark);
    this.shared.set(shared);
    this.apply();
  }

  /** Changes the base preset (persisted with the overrides). */
  setPreset(preset: ThemePreset): void {
    this.preset.set(preset);
    this.apply();
  }

  /** Sets an override; an empty value removes it. */
  set(scope: ThemeScope, token: string, value: string): void {
    const next = { ...this[scope]() };
    if (value.trim()) next[token] = value.trim();
    else delete next[token];
    this[scope].set(next);
    this.apply();
  }

  reset(scope: ThemeScope, token: string): void {
    this.set(scope, token, '');
  }

  /** Number of overridden tokens over both modes and the shared set. */
  readonly count = computed(
    () =>
      Object.keys(this.light()).length +
      Object.keys(this.dark()).length +
      Object.keys(this.shared()).length,
  );

  /** Removes the given tokens from all sets (the Theme menu takes over what the designer overrode). */
  remove(tokens: readonly string[]): void {
    const strip = (o: ThemeOverrides) =>
      Object.fromEntries(Object.entries(o).filter(([name]) => !tokens.includes(name)));
    this.light.set(strip(this.light()));
    this.dark.set(strip(this.dark()));
    this.shared.set(strip(this.shared()));
    this.apply();
  }

  /** Clears all overrides; with `preset` the base preset follows it (Theme menu "Reset"). */
  resetAll(preset?: ThemePreset): void {
    if (preset) this.preset.set(preset);
    this.light.set({});
    this.dark.set({});
    this.shared.set({});
    this.apply();
  }

  private apply(): void {
    const [light, dark, shared] = [this.light(), this.dark(), this.shared()];
    const css = themeCss(light, dark, shared, true);
    if (!css) {
      this.style?.remove();
      this.style = null;
    } else {
      if (!this.style) {
        this.style = this.document.createElement('style');
        this.style.id = STYLE_ID;
        this.document.head.appendChild(this.style);
      }
      this.style.textContent = css;
    }
    try {
      const preset = this.preset();
      if (css || preset !== THEME_PRESETS[0])
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ light, dark, shared, preset }));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage unavailable: the overrides only live until the reload
    }
  }

  private load(): void {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!isRecord(stored)) return;
      // Data from before the shared set kept every token per mode: shared tokens move over, light wins over dark.
      const [light, dark] = [sanitize(stored['light']), sanitize(stored['dark'])];
      const shared: ThemeOverrides = {};
      for (const mode of [dark, light]) {
        for (const name of Object.keys(mode)) {
          if (!isSharedToken(name)) continue;
          shared[name] = mode[name];
          delete mode[name];
        }
      }
      this.light.set(light);
      this.dark.set(dark);
      const stored_shared = Object.fromEntries(
        Object.entries(sanitize(stored['shared'])).filter(([name]) => isSharedToken(name)),
      );
      this.shared.set({ ...shared, ...stored_shared });
      this.preset.set(THEME_PRESETS.find((p) => p === stored['preset']) ?? THEME_PRESETS[0]);
    } catch {
      // corrupt or unavailable: start without overrides
    }
  }
}
