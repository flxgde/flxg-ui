import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';

/** Showcase-only: demonstrates overriding @flxg/ui tokens at runtime. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;

  readonly dark = signal(localStorage.getItem('sc-dark') === '1');
  readonly primary = signal(localStorage.getItem('sc-primary') ?? '');
  readonly radius = signal(Number(localStorage.getItem('sc-radius') ?? 6));

  constructor() {
    effect(() => {
      const dark = this.dark();
      this.root.classList.toggle('dark', dark);
      localStorage.setItem('sc-dark', dark ? '1' : '0');
    });
    effect(() => {
      const primary = this.primary();
      if (primary) {
        this.root.style.setProperty('--fx-primary', primary);
      } else {
        this.root.style.removeProperty('--fx-primary');
      }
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
