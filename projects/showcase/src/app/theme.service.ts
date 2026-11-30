import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { ScThemeOverrides } from './pages/theme-designer/theme-overrides';
import {
  PRIMARY_PRESETS,
  THEME_PRESETS,
  ThemePreset,
  presetAccent,
  primaryPresetCss,
  radiusTokens,
  themePresetAttribute,
} from './theme-presets';

function storedTheme(): ThemePreset {
  const label = localStorage.getItem('sc-theme');
  return THEME_PRESETS.find((p) => p === label) ?? THEME_PRESETS[0];
}

/** Older sessions stored "Default" (= the preset's own primary): it resolves to the preset's accent. */
function storedAccent(preset: ThemePreset): string {
  const label = localStorage.getItem('sc-primary');
  return PRIMARY_PRESETS.find((p) => p.label === label)?.label ?? presetAccent(preset);
}

/** Versioned key: older sessions stored the former default (6) there, which would override every preset radius. */
const RADIUS_KEY = 'sc-radius-v2';

function storedRadius(): number | null {
  localStorage.removeItem('sc-radius');
  const value = localStorage.getItem(RADIUS_KEY);
  const radius = value === null ? NaN : Number(value);
  return Number.isFinite(radius) ? radius : null;
}

const ACCENT_TOKENS = [
  '--fx-primary',
  '--fx-primary-contrast',
  '--fx-primary-shade',
  '--fx-primary-text',
  '--fx-ring-color',
];
const RADIUS_TOKENS = Object.keys(radiusTokens(0));

/** Showcase-only: demonstrates overriding @flxgde/ui tokens at runtime. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly root = this.doc.documentElement;
  private readonly overrides = inject(ScThemeOverrides);

  readonly dark = signal(localStorage.getItem('sc-dark') === '1');
  /** Library theme preset, applied as `data-fx-theme` on `<html>`. */
  readonly preset = signal<ThemePreset>(storedTheme());
  /** Label of the selected accent; unknown stored values (older versions saved "Default" or a color) mean the preset's. */
  readonly primary = signal(storedAccent(this.preset()));
  /** Radius in px set with the slider; `null` keeps the radius of the selected preset (nothing is overridden). */
  readonly radius = signal<number | null>(storedRadius());

  /** Chooses a theme preset in the menu; the accent follows to the preset's own one so the swatch stays truthful. */
  choosePreset(preset: ThemePreset): void {
    this.preset.set(preset);
    this.primary.set(presetAccent(preset));
  }

  /** Chooses an accent from the menu; the designer's primary overrides would beat it silently, so they are removed. */
  chooseAccent(label: string): void {
    this.overrides.remove(ACCENT_TOKENS);
    this.primary.set(label);
  }

  /** Sets (or with `null` clears) the radius from the menu; the designer's radius overrides are removed. */
  chooseRadius(radius: number | null): void {
    this.overrides.remove(RADIUS_TOKENS);
    this.radius.set(radius);
  }

  constructor() {
    effect(() => {
      const dark = this.dark();
      this.root.classList.toggle('dark', dark);
      localStorage.setItem('sc-dark', dark ? '1' : '0');
    });
    effect(() => {
      const preset = this.preset();
      const attribute = themePresetAttribute(preset);
      if (attribute) this.root.setAttribute('data-fx-theme', attribute);
      else this.root.removeAttribute('data-fx-theme');
      localStorage.setItem('sc-theme', preset);
    });
    const style = this.doc.createElement('style');
    this.doc.head.appendChild(style);
    effect(() => {
      const primary = this.primary();
      style.textContent = primaryPresetCss(primary, this.preset());
      localStorage.setItem('sc-primary', primary);
    });
    effect(() => {
      const r = this.radius();
      for (const name of Object.keys(radiusTokens(0))) this.root.style.removeProperty(name);
      if (r === null) {
        localStorage.removeItem(RADIUS_KEY);
        return;
      }
      for (const [name, value] of Object.entries(radiusTokens(r)))
        this.root.style.setProperty(name, value);
      localStorage.setItem(RADIUS_KEY, String(r));
    });
  }
}
