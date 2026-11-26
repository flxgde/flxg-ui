import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { DatepickerFirstDayExample } from './examples/first-day.example';
import { DatepickerInlineExample } from './examples/inline.example';
import { DatepickerLimitsExample } from './examples/limits.example';
import { DatepickerPickerExample } from './examples/picker.example';
import { DatepickerPickerBarExample } from './examples/picker-bar.example';
import { DatepickerPickerFloatExample } from './examples/picker-float.example';
import { DatepickerPickerFormatExample } from './examples/picker-format.example';
import { DatepickerPickerFormsExample } from './examples/picker-forms.example';
import { DatepickerPickerLimitsExample } from './examples/picker-limits.example';
import { DatepickerPickerRangeExample } from './examples/picker-range.example';
import { DatepickerPickerTimeExample } from './examples/picker-time.example';
import { DatepickerRangeExample } from './examples/range.example';
import { DatepickerTimeExample } from './examples/time.example';
import { DATEPICKER_API } from './datepicker-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    DatepickerPickerExample,
    DatepickerPickerRangeExample,
    DatepickerPickerTimeExample,
    DatepickerPickerFormatExample,
    DatepickerPickerLimitsExample,
    DatepickerPickerBarExample,
    DatepickerPickerFormsExample,
    DatepickerPickerFloatExample,
    DatepickerInlineExample,
    DatepickerRangeExample,
    DatepickerLimitsExample,
    DatepickerTimeExample,
    DatepickerFirstDayExample,
  ],
  templateUrl: './datepicker-page.html',
})
export default class DatepickerPage {
  protected readonly api = DATEPICKER_API;
}
