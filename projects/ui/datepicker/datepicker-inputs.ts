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
import { FxFormControl, FxSize, injectFxConfig, injectId } from '@flxgde/ui';
import { fxDevWarn } from '@flxgde/ui/private';
import { FxCalendarSelectionMode } from './calendar-selection';
import { resolveDatePattern } from './date-pattern';
import { FxDateRange } from './date-range';
import { isWithin } from './date-utils';
import * as styles from './datepicker.styles';

/**
 * Inputs and derived state of `fx-datepicker` (text, format, classes). Base class of `FxDatePicker` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxDatePickerInputs extends FxFormControl<Date | FxDateRange | null> {
  protected readonly config = injectFxConfig();
  /** The text in the input; differs from the formatted value while the user types. */
  protected readonly text = signal('');
  /** The typed text is not a valid date (or outside min / max). */
  protected readonly parseError = signal(false);

  /** `Date` for `selectionMode="single"`, `FxDateRange` for `"range"`, `null` without value. */
  readonly value = model<Date | FxDateRange | null>(null);
  /** One day (`value` is a `Date`) or a range of days (`value` is an `FxDateRange`). */
  readonly selectionMode = input<FxCalendarSelectionMode>('single');
  /** PrimeNG style tokens (`dd.mm.yy`); default is the locale's format. */
  readonly dateFormat = input<string>();
  /** Earliest selectable day (inclusive, time ignored); typed dates before it are invalid. */
  readonly minDate = input<Date | null>(null);
  /** Latest selectable day (inclusive, time ignored); typed dates after it are invalid. */
  readonly maxDate = input<Date | null>(null);
  /** Hour and minute fields (single selection only); the popup stays open while picking. */
  readonly showTime = input(false, { transform: booleanAttribute });
  /** Clear button in the input. */
  readonly showClear = input(false, { transform: booleanAttribute });
  /** "Today" and "Clear" buttons below the calendar. */
  readonly showButtonBar = input(false, { transform: booleanAttribute });
  /** `0` = Sunday … `6` = Saturday. Default: `FxConfig.firstDayOfWeek`, then the locale. */
  readonly firstDayOfWeek = input<number | null>(null);
  /** Placeholder of the text input, e.g. the expected format. */
  readonly placeholder = input<string>();
  /** Id of the text input, for `<label for>`. */
  readonly inputId = input(injectId('datepicker'));
  /** Control size; default `FxConfig.size`. */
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
          fxDevWarn('datepicker', 'showTime works with selectionMode="single" only.');
        }
      });
    }
  }
}
