import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-picker-bar-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker],
  template: `
    <fx-datepicker showClear showButtonBar [placeholder]="hint" [(value)]="cleared" />
    <span class="text-sm text-fx-fg-muted">Value: {{ show(cleared()) }}</span>
  `,
})
export class DatepickerPickerBarExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly cleared = signal<Date | FxDateRange | null>(null);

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
