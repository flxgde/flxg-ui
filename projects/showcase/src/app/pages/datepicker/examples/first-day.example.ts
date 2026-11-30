import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxCalendar, FxDateRange } from '@flxgde/ui/datepicker';

@Component({
  selector: 'sc-datepicker-first-day-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCalendar],
  template: `
    <div class="flex flex-wrap items-start gap-6">
      <div class="flex flex-col gap-2">
        <span class="text-sm font-medium">firstDayOfWeek = 0 (Sunday)</span>
        <fx-calendar [firstDayOfWeek]="0" [(value)]="sunday" />
      </div>
      <div class="flex flex-col gap-2">
        <span class="text-sm font-medium">firstDayOfWeek = 1 (Monday)</span>
        <fx-calendar [firstDayOfWeek]="1" [(value)]="monday" />
      </div>
    </div>
  `,
})
export class DatepickerFirstDayExample {
  protected readonly sunday = signal<Date | FxDateRange | null>(null);
  protected readonly monday = signal<Date | FxDateRange | null>(null);
}
