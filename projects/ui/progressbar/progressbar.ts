import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  numberAttribute,
} from '@angular/core';

/**
 * Progress bar for determinate (0–100) and indeterminate progress. Pure display; give it an
 * accessible name with `aria-label` or `aria-labelledby`. The indeterminate animation stops
 * for `prefers-reduced-motion` (a static segment is shown instead).
 *
 * ```html
 * <fx-progressbar [value]="40" aria-label="Upload" />
 * <fx-progressbar mode="indeterminate" aria-label="Loading" />
 * ```
 *
 * CSS variables: `--fx-progressbar-height` (default `1.25rem`, `0.5rem` without label),
 * `--fx-progressbar-color` (bar color, default primary; the `color` input wins).
 */
@Component({
  selector: 'fx-progressbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    class: 'relative block w-full overflow-hidden rounded-full bg-fx-bg-emphasis',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'determinate() ? rounded() : null',
    '[attr.aria-valuetext]': 'determinate() ? text() : null',
    '[style.height]': 'height()',
  },
  templateUrl: './progressbar.html',
})
export class FxProgressbar {
  /** Progress from 0 to 100; values outside are clamped. */
  readonly value = input(0, { transform: numberAttribute });
  /** Indeterminate shows a sweeping segment and sets no `aria-valuenow`. */
  readonly mode = input<'determinate' | 'indeterminate'>('determinate');
  /** Shows the value and unit inside the bar (determinate only). */
  readonly showValue = input(true, { transform: booleanAttribute });
  /** Text appended to the value. */
  readonly unit = input('%');
  /** Any CSS color for the bar; overrides `--fx-progressbar-color`. */
  readonly color = input<string>();

  protected readonly determinate = computed(() => this.mode() === 'determinate');
  protected readonly clamped = computed(() => Math.min(100, Math.max(0, this.value() || 0)));
  protected readonly rounded = computed(() => Math.round(this.clamped()));
  protected readonly text = computed(() => `${this.rounded()}${this.unit()}`);
  protected readonly height = computed(() =>
    this.determinate() && this.showValue()
      ? 'var(--fx-progressbar-height, 1.25rem)'
      : 'var(--fx-progressbar-height, 0.5rem)',
  );
}
