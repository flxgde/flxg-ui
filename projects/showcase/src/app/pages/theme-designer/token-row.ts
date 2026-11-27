import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import { contrastRatio, resolveColor, toHex } from './color-utils';
import { ThemeScope } from './theme-css';
import { ScThemeOverrides } from './theme-overrides';
import { isValidValue } from './theme-validate';
import { ThemeToken } from './theme-tokens';

/** One token of the theme designer: raw value input, color picker, contrast hint and reset. */
@Component({
  selector: 'sc-token-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInput, FxButton],
  host: { class: 'grid grid-cols-[12rem_1fr_2rem_4.5rem_3.5rem] items-center gap-2 py-1 text-xs' },
  templateUrl: './token-row.html',
})
export class ScTokenRow {
  private readonly overrides = inject(ScThemeOverrides);

  readonly token = input.required<ThemeToken>();
  readonly scope = input.required<ThemeScope>();
  /** Hidden element with class `light` / `dark` whose computed style holds the effective token values. */
  readonly probe = input.required<HTMLElement>();

  /** Suffix for accessible names: the mode, or "both modes" for a shared token. */
  protected readonly scopeLabel = computed(() =>
    this.scope() === 'shared' ? 'both modes' : this.scope(),
  );
  protected readonly override = computed(
    () => this.overrides[this.scope()]()[this.token().name] ?? '',
  );
  /** Current value of the token in this mode (default or override). */
  protected readonly effective = computed(() => this.read(this.token().name));
  protected readonly hex = computed(() => {
    const rgb = this.token().kind === 'color' ? resolveColor(this.probe(), this.effective()) : null;
    return rgb ? toHex(rgb) : '';
  });
  /** WCAG contrast of a `-contrast` token on its base color. */
  protected readonly contrast = computed(() => {
    const name = this.token().name;
    if (!name.endsWith('-contrast')) return null;
    const probe = this.probe();
    const text = resolveColor(probe, this.effective());
    const background = resolveColor(probe, this.read(name.replace(/-contrast$/, '')));
    return text && background ? contrastRatio(text, background) : null;
  });

  /** Set while the typed text is not a valid value; the previous valid override stays in place. */
  protected readonly error = signal('');

  protected set(value: string): void {
    const { name, kind } = this.token();
    if (value.trim() && !isValidValue(kind, value.trim())) {
      this.error.set(`Not a valid ${kind} value, keeping the previous one.`);
      return;
    }
    this.error.set('');
    this.overrides.set(this.scope(), name, value);
  }

  /** Reads a token from the probe; the dependency on the overrides makes it re-run after every change. */
  private read(name: string): string {
    this.overrides.light();
    this.overrides.dark();
    this.overrides.shared();
    this.overrides.preset(); // the probe's preset scope changes the effective values
    return getComputedStyle(this.probe()).getPropertyValue(name).trim();
  }
}
