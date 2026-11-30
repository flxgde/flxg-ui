import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxInput } from '@flxgde/ui/input';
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
  host: {
    class:
      'grid grid-cols-[1fr_2rem_4.5rem_3.5rem] sm:grid-cols-[12rem_1fr_2rem_4.5rem_3.5rem] items-center gap-2 py-1 text-xs',
  },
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
  protected readonly effective = computed(() => {
    const { name, derived } = this.token();
    return this.read(name) || derived || '';
  });
  protected readonly hex = computed(() => {
    const rgb = this.token().kind === 'color' ? resolveColor(this.probe(), this.effective()) : null;
    return rgb ? toHex(rgb) : '';
  });
  /** Placeholder of an optional token: the derived value, or the one the preset pins (see `placeholderHint`). */
  protected readonly placeholder = computed(() =>
    this.token().optional && !this.preset() ? this.hex() || this.effective() : this.effective(),
  );
  /** Whether the preset pins an optional token. */
  private readonly preset = computed(() => this.token().optional && !!this.read(this.token().name));
  /** Title of the input: where the placeholder value comes from. */
  protected readonly placeholderHint = computed(() => {
    const { optional, derived } = this.token();
    if (!optional) return derived ? `Derived from: ${derived}` : '';
    return this.preset()
      ? `Preset: ${this.effective()}`
      : `Derived${derived ? ' from ' + derived : ''}: ${this.hex() || this.effective()}`;
  });
  /** The token a contrast hint is measured against: the base color of a `-contrast` token, `--fx-bg` for `-text`. */
  protected readonly contrastOn = computed(() => {
    const { name, contrastOn } = this.token();
    return contrastOn ?? (name.endsWith('-contrast') ? name.replace(/-contrast$/, '') : '');
  });
  /** WCAG contrast of a `-contrast` or optional `-text` token on its background. */
  protected readonly contrast = computed(() => {
    const on = this.contrastOn();
    if (!on) return null;
    const probe = this.probe();
    const text = resolveColor(probe, this.effective());
    const background = resolveColor(probe, this.read(on));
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
