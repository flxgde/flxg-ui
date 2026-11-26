import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { injectFxConfig } from '@flxg/ui';
import { FxCalendar, FxDatePicker, FxDateRange } from '@flxg/ui/datepicker';
import { FxFloatLabel } from '@flxg/ui/field';
import { SC_DOC } from '../../shared';
import { DATEPICKER_API } from './datepicker-page.api';
import { DATEPICKER_CODE } from './datepicker-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxCalendar, FxDatePicker, FxFloatLabel, ReactiveFormsModule],
  templateUrl: './datepicker-page.html',
})
export default class DatepickerPage {
  protected readonly code = DATEPICKER_CODE;
  protected readonly api = DATEPICKER_API;

  protected readonly date = signal<Date | FxDateRange | null>(null);
  protected readonly range = signal<Date | FxDateRange | null>(null);
  protected readonly limited = signal<Date | FxDateRange | null>(null);
  protected readonly dateTime = signal<Date | FxDateRange | null>(null);
  protected readonly sunday = signal<Date | FxDateRange | null>(null);
  protected readonly monday = signal<Date | FxDateRange | null>(null);
  protected readonly picked = signal<Date | FxDateRange | null>(null);
  protected readonly period = signal<Date | FxDateRange | null>(null);
  protected readonly appointment = signal<Date | FxDateRange | null>(null);
  protected readonly formatted = signal<Date | FxDateRange | null>(null);
  protected readonly bounded = signal<Date | FxDateRange | null>(null);
  protected readonly cleared = signal<Date | FxDateRange | null>(null);
  protected readonly floating = signal<Date | FxDateRange | null>(null);
  protected readonly birthday = new FormControl<Date | null>(null, Validators.required);
  private readonly locale = injectFxConfig().locale;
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
