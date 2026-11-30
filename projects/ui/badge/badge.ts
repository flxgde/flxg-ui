import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FxSeverity, FxSize } from '@flxgde/ui';
import { FX_SEVERITY_VARS } from '@flxgde/ui/private';

const SIZES: Record<FxSize, string> = {
  sm: 'h-4 min-w-4 px-1 text-[0.625rem]',
  md: 'h-5 min-w-5 px-1.5 text-xs',
  lg: 'h-6 min-w-6 px-2 text-sm',
};

/**
 * Compact counter / indicator. Without a value it renders as a dot.
 *
 * ```html
 * Messages <fx-badge [value]="unread()" severity="danger" />
 * ```
 */
@Component({
  selector: 'fx-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: `{{ value() }}`,
})
export class FxBadge {
  readonly value = input<string | number | null>();
  readonly severity = input<FxSeverity>('primary');
  readonly size = input<FxSize>('md');

  protected readonly classes = computed(() => {
    const v = this.value();
    const hasValue = v !== null && v !== undefined && v !== '';
    return [
      'inline-flex items-center justify-center rounded-full bg-(--_fx-c) font-bold leading-none text-(--_fx-c-contrast) align-middle tabular-nums',
      FX_SEVERITY_VARS[this.severity()],
      hasValue ? SIZES[this.size()] : 'size-2',
    ].join(' ');
  });
}
