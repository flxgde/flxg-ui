import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { FX_SEVERITY_VARS, FxSeverity } from '@flxg/ui';

export type FxTagVariant = 'subtle' | 'solid' | 'outlined';

const VARIANTS: Record<FxTagVariant, string> = {
  subtle:
    'border-transparent bg-[color-mix(in_oklab,var(--_fx-c)_14%,var(--fx-bg))] text-[color:color-mix(in_oklab,var(--_fx-c-text)_70%,var(--fx-fg))]',
  solid: 'border-transparent bg-(--_fx-c) text-(--_fx-c-contrast)',
  outlined: 'border-(--_fx-c) bg-transparent text-(--_fx-c-text)',
};

/**
 * Small status label.
 *
 * ```html
 * <fx-tag severity="success">Active</fx-tag>
 * <fx-tag severity="danger" variant="solid" rounded>Error</fx-tag>
 * ```
 *
 * CSS variables: `--fx-tag-radius`.
 */
@Component({
  selector: 'fx-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: `{{ value() }}<ng-content />`,
})
export class FxTag {
  readonly severity = input<FxSeverity>('primary');
  readonly variant = input<FxTagVariant>('subtle');
  /** Text, alternative to projected content. */
  readonly value = input<string | number | null>();
  /** Pill shape. */
  readonly rounded = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() =>
    [
      'inline-flex items-center gap-1 border px-2 py-0.5 text-xs leading-4 font-semibold whitespace-nowrap align-middle',
      this.rounded() ? 'rounded-full' : 'rounded-[var(--fx-tag-radius,var(--fx-radius-sm))]',
      FX_SEVERITY_VARS[this.severity()],
      VARIANTS[this.variant()],
    ].join(' '),
  );
}
