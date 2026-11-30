import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-picker-time-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker],
  template: `
    <fx-datepicker showTime [placeholder]="hint + ' hh:mm'" [(value)]="appointment" />
    <span class="text-sm text-fx-fg-muted">Value: {{ show(appointment(), true) }}</span>
  `,
})
export class DatepickerPickerTimeExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly appointment = signal<Date | FxDateRange | null>(null);

  /** The expected format of the locale as placeholder, e.g. `mm/dd/yyyy`. */
  protected readonly hint = new Intl.DateTimeFormat(this.locale)
    .formatToParts(new Date(2026, 0, 31))
    .map(({ type, value }) => ({ day: 'dd', month: 'mm', year: 'yyyy' })[type as string] ?? value)
    .join('');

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
