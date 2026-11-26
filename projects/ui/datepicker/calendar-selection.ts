import { FxCalendarLimits } from './calendar-model';
import { FxDateRange } from './date-range';
import { isAfter, isBefore, startOfDay, withTime } from './date-utils';

/** One day or a range of days. */
export type FxCalendarSelectionMode = 'single' | 'range';

/**
 * Range picking: the first click sets `start`, the second sets `end` (swapped when it lies before `start`),
 * a click on a complete range starts a new one.
 */
export function pickRangeDay(
  range: FxDateRange | null,
  date: Date,
): { value: FxDateRange; complete: boolean } {
  const start = range?.start;
  if (!start || range.end) {
    return { value: { start: startOfDay(date), end: null }, complete: false };
  }
  const [from, to] = isBefore(date, start) ? [date, start] : [start, date];
  return { value: { start: startOfDay(from), end: startOfDay(to) }, complete: true };
}

/**
 * The new value after `date` was picked. `time` is the current value in single mode with time fields, whose
 * hour and minute the new date keeps.
 */
export function pickDay(
  mode: FxCalendarSelectionMode,
  range: FxDateRange | null,
  date: Date,
  time: Date | null,
): { value: Date | FxDateRange; complete: boolean } {
  return mode === 'range'
    ? pickRangeDay(range, date)
    : { value: withTime(date, time?.getHours(), time?.getMinutes()), complete: true };
}

/** `date` as a local day, moved into `minDate` … `maxDate`. */
export function clampDate(date: Date, limits: FxCalendarLimits): Date {
  const { min, max } = limits;
  return startOfDay(min && isBefore(date, min) ? min : max && isAfter(date, max) ? max : date);
}
