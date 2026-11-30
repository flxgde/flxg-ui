import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import { FxSeverity } from '@flxgde/ui';
import { FX_SEVERITY_VARS } from '@flxgde/ui/private';
import { fxMeterWidths } from './meter-group.math';
import { FxMeterItem } from './meter-group.types';

const CYCLE: FxSeverity[] = ['primary', 'success', 'warn', 'danger', 'info', 'secondary'];

/**
 * Stacked bar that shows how parts add up to a whole, with a legend.
 *
 * ```html
 * <fx-meter-group [value]="[{ label: 'Apps', value: 16 }, { label: 'Media', value: 24, severity: 'success' }]" />
 * ```
 */
@Component({
  selector: 'fx-meter-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: { class: 'flex flex-col gap-2' },
  templateUrl: './meter-group.html',
})
export class FxMeterGroup {
  readonly value = input<FxMeterItem[]>([]);
  /** Value that fills the whole bar. */
  readonly max = input(100, { transform: numberAttribute });
  readonly labelPosition = input<'start' | 'end' | 'none'>('end');

  /** Widths in percent; the segments never add up to more than the bar. */
  protected readonly segments = computed(() => {
    const items = this.value();
    const widths = fxMeterWidths(
      items.map((item) => item.value),
      this.max(),
    );
    return items.map((item, index) => ({
      item,
      width: widths[index],
      color: item.color ?? null,
      vars: FX_SEVERITY_VARS[item.severity ?? CYCLE[index % CYCLE.length]],
    }));
  });
}
