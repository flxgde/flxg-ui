import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectFxConfig } from '@flxgde/ui';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-picker-forms-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker, ReactiveFormsModule],
  template: `
    <fx-datepicker [placeholder]="hint" [formControl]="birthday" />
    <span class="text-sm text-fx-fg-muted"
      >Value: {{ show(birthday.value) }} · touched: {{ birthday.touched }} · dirty:
      {{ birthday.dirty }} · valid: {{ birthday.valid }}</span
    >
  `,
})
export class DatepickerPickerFormsExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly birthday = new FormControl<Date | null>(null, Validators.required);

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
