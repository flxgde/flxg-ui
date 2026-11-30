import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxCalendar, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-limits-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCalendar],
  template: `
    <fx-calendar [minDate]="min()" [maxDate]="max()" [(value)]="limited" />
    <span class="text-sm text-fx-fg-muted">Value: {{ show(limited()) }}</span>
  `,
})
export class DatepickerLimitsExample {
  private readonly locale = injectFxConfig().locale;
  protected readonly limited = signal<Date | FxDateRange | null>(null);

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
