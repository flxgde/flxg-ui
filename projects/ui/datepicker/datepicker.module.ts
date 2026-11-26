import { NgModule } from '@angular/core';
import { FxCalendar } from './calendar';
import { FxDatePicker } from './datepicker';

/**
 * All template-facing datepicker declarables as one standalone import.
 *
 * @example
 * ```ts
 * @Component({ imports: [FX_DATEPICKER] })
 * ```
 */
export const FX_DATEPICKER = [FxDatePicker, FxCalendar] as const;

/** NgModule form of `FX_DATEPICKER` for NgModule-based apps (PrimeNG: `DatePickerModule`). */
@NgModule({ imports: [...FX_DATEPICKER], exports: [...FX_DATEPICKER] })
export class FxDatePickerModule {}
