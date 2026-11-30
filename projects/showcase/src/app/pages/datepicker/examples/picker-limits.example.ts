import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-picker-limits-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker],
  template: `
    <fx-datepicker [placeholder]="hint" [minDate]="min()" [maxDate]="max()" [(value)]="bounded" />
    <span class="text-sm text-fx-fg-muted">Value: {{ show(bounded()) }}</span>
  `,
})
export class DatepickerPickerLimitsExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly bounded = signal<Date | FxDateRange | null>(null);

  /** The expected format of the locale as placeholder, e.g. `mm/dd/yyyy`. */
  protected readonly hint = new Intl.DateTimeFormat(this.locale)
    .formatToParts(new Date(2026, 0, 31))
    .map(({ type, value }) => ({ day: 'dd', month: 'mm', year: 'yyyy' })[type as string] ?? value)
    .join('');

  /** Allowed from 5 days ago to 20 days ahead, so the limits are visible in any month. */
  protected readonly min = computed(() => this.offset(-5));
  protected readonly max = computed(() => this.offset(20));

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

  private offset(days: number): Date {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }
}
