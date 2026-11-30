import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-picker-format-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker],
  template: `
    <fx-datepicker dateFormat="dd.mm.yy" placeholder="dd.mm.yyyy" [(value)]="formatted" />
    <span class="text-sm text-fx-fg-muted">Value: {{ show(formatted()) }}</span>
  `,
})
export class DatepickerPickerFormatExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly formatted = signal<Date | FxDateRange | null>(null);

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
