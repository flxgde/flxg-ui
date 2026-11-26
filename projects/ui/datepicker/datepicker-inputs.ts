import {
  Directive,
  booleanAttribute,
  computed,
  effect,
  input,
  isDevMode,
  model,
  signal,
} from '@angular/core';
import { FxFormControl, FxSize, injectFxConfig, injectId } from '@flxg/ui';
import { FxCalendarSelectionMode } from './calendar-selection';
import { resolveDatePattern } from './date-pattern';
import { FxDateRange } from './date-range';
import { isWithin } from './date-utils';
import * as styles from './datepicker.styles';

/**
 * Inputs and derived state of `fx-datepicker` (text, format, classes). Building block, not part of the documented API.
 */
@Directive()
export abstract class FxDatePickerInputs extends FxFormControl<Date | FxDateRange | null> {
  protected readonly config = injectFxConfig();
  /** The text in the input; differs from the formatted value while the user types. */
  protected readonly text = signal('');
  /** The typed text is not a valid date (or outside min / max). */
  protected readonly parseError = signal(false);

  readonly value = model<Date | FxDateRange | null>(null);
  readonly selectionMode = input<FxCalendarSelectionMode>('single');
  /** PrimeNG style tokens (`dd.mm.yy`); default is the locale's format. */
  readonly dateFormat = input<string>();
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  /** Hour and minute fields (single selection only); the popup stays open while picking. */
  readonly showTime = input(false, { transform: booleanAttribute });
  /** Clear button in the input. */
  readonly showClear = input(false, { transform: booleanAttribute });
  /** "Today" and "Clear" buttons below the calendar. */
  readonly showButtonBar = input(false, { transform: booleanAttribute });
  /** `0` = Sunday … `6` = Saturday. Default: `FxConfig.firstDayOfWeek`, then the locale. */
  readonly firstDayOfWeek = input<number | null>(null);
  readonly placeholder = input<string>();
  readonly inputId = input(injectId('datepicker'));
  readonly size = input<FxSize>();
  /** Full width. */
  readonly fluid = input(false, { transform: booleanAttribute });

  protected readonly timeEnabled = computed(
    () => this.showTime() && this.selectionMode() === 'single',
  );
  protected readonly tokens = computed(() =>
    resolveDatePattern({
      dateFormat: this.dateFormat(),
      showTime: this.timeEnabled(),
      locale: this.config.locale,
    }),
  );
  protected readonly hasError = computed(() => this.errorState() || this.parseError());
  protected readonly hostClasses = computed(
    () => 'relative min-w-0 align-middle ' + (this.fluid() ? 'block w-full' : 'inline-block'),
  );
  protected readonly inputClasses = computed(
    () =>
      `${styles.DATEPICKER_INPUT} ${styles.DATEPICKER_INPUT_SIZES[this.size() ?? this.config.size]} ` +
      (this.showClear() ? 'pe-16' : 'pe-10'),
  );
  protected readonly todayDisabled = computed(
    () => !isWithin(new Date(), this.minDate(), this.maxDate()),
  );

  constructor() {
    super();
    if (isDevMode()) {
      effect(() => {
        if (this.showTime() && this.selectionMode() === 'range') {
          console.warn('[fx-datepicker] showTime works with selectionMode="single" only.');
        }
      });
    }
  }
}
