import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import {
  PRIMARY_PRESETS,
  THEME_PRESETS,
  ThemePreset,
  primaryPresetCss,
  radiusTokens,
  themePresetAttribute,
} from './theme-presets';

function storedPreset(): string {
  const label = localStorage.getItem('sc-primary');
  return PRIMARY_PRESETS.find((p) => p.label === label)?.label ?? PRIMARY_PRESETS[0].label;
}

function storedTheme(): ThemePreset {
  const label = localStorage.getItem('sc-theme');
  return THEME_PRESETS.find((p) => p === label) ?? THEME_PRESETS[0];
}

/** Versioned key: older sessions stored the former default (6) there, which would override every preset radius. */
const RADIUS_KEY = 'sc-radius-v2';

function storedRadius(): number | null {
  localStorage.removeItem('sc-radius');
  const value = localStorage.getItem(RADIUS_KEY);
  const radius = value === null ? NaN : Number(value);
  return Number.isFinite(radius) ? radius : null;
}

/** Showcase-only: demonstrates overriding @flxg/ui tokens at runtime. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly root = this.doc.documentElement;

  readonly dark = signal(localStorage.getItem('sc-dark') === '1');
  /** Library theme preset, applied as `data-fx-theme` on `<html>`. */
  readonly preset = signal<ThemePreset>(storedTheme());
  /** Label of the selected accent preset; unknown stored values (older versions saved a color) mean Default. */
  readonly primary = signal(storedPreset());
  /** Radius in px set with the slider; `null` keeps the radius of the selected preset (nothing is overridden). */
  readonly radius = signal<number | null>(storedRadius());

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
      style.textContent = primaryPresetCss(primary);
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
