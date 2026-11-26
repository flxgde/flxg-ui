import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { PRIMARY_PRESETS, primaryPresetCss } from './theme-presets';

function storedPreset(): string {
  const label = localStorage.getItem('sc-primary');
  return PRIMARY_PRESETS.find((p) => p.label === label)?.label ?? PRIMARY_PRESETS[0].label;
}

/** Showcase-only: demonstrates overriding @flxg/ui tokens at runtime. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly root = this.doc.documentElement;

  readonly dark = signal(localStorage.getItem('sc-dark') === '1');
  /** Label of the selected accent preset; unknown stored values (older versions saved a color) mean Default. */
  readonly primary = signal(storedPreset());
  readonly radius = signal(Number(localStorage.getItem('sc-radius') ?? 6));

  constructor() {
    effect(() => {
      const dark = this.dark();
      this.root.classList.toggle('dark', dark);
      localStorage.setItem('sc-dark', dark ? '1' : '0');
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
      this.root.style.setProperty('--fx-radius', `${r}px`);
      this.root.style.setProperty('--fx-radius-sm', `${Math.round(r * 0.66)}px`);
      this.root.style.setProperty('--fx-radius-lg', `${r * 2}px`);
      localStorage.setItem('sc-radius', String(r));
    });
  }
}
