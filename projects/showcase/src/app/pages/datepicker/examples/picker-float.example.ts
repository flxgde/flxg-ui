import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxDatePicker, FxDateRange } from '@flxgde/ui/datepicker';
import { FxFloatLabel } from '@flxgde/ui/field';

@Component({
  selector: 'sc-datepicker-picker-float-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker, FxFloatLabel],
  template: `
    <fx-float-label variant="on">
      <fx-datepicker inputId="float-date" [(value)]="floating" />
      <label for="float-date">Start date</label>
    </fx-float-label>
  `,
})
export class DatepickerPickerFloatExample {
  protected readonly floating = signal<Date | FxDateRange | null>(null);
}
