import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxCalendar, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-range-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCalendar],
  template: `
    <fx-calendar selectionMode="range" [(value)]="range" />
    <span class="text-sm text-fx-fg-muted">Value: {{ show(range()) }}</span>
  `,
})
export class DatepickerRangeExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly range = signal<Date | FxDateRange | null>(null);

  protected show(value: Date | FxDateRange | null, withTime = false): string {
    if (value === null) {
      return 'none';
    }
    const format = (date: Date | null) =>
      date === null
        ? '…'
        : date.toLocaleString(
            this.locale,
            withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' },
          );
    return value instanceof Date ? format(value) : `${format(value.start)} – ${format(value.end)}`;
  }
}
