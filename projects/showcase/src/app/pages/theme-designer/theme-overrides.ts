import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { ThemeMode, ThemeOverrides, themeCss } from './theme-css';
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
  readonly changed = computed(
    () => Object.keys(this.light()).length + Object.keys(this.dark()).length > 0,
  );

  constructor() {
    this.load();
    this.apply();
  }

  /** Sets an override; an empty value removes it. */
  set(mode: ThemeMode, token: string, value: string): void {
    const next = { ...this[mode]() };
    if (value.trim()) next[token] = value.trim();
    else delete next[token];
    this[mode].set(next);
    this.apply();
  }

  reset(mode: ThemeMode, token: string): void {
    this.set(mode, token, '');
  }

  resetAll(): void {
    this.light.set({});
    this.dark.set({});
    this.apply();
  }

  private apply(): void {
    const [light, dark] = [this.light(), this.dark()];
    const css = themeCss(light, dark, true);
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
      if (css) localStorage.setItem(STORAGE_KEY, JSON.stringify({ light, dark }));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // storage unavailable: the overrides only live until the reload
    }
  }

  private load(): void {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!isRecord(stored)) return;
      this.light.set(sanitize(stored['light']));
      this.dark.set(sanitize(stored['dark']));
    } catch {
      // corrupt or unavailable: start without overrides
    }
  }
}
