import { FxCalendarLimits, decadeStart } from './calendar-model';
import { FxLabels } from '@flxg/ui';
import { FxDateRange } from './date-range';
import { isAfter, isBefore, startOfDay } from './date-utils';

export type FxCalendarView = 'day' | 'month' | 'year';

/** Title of the header: month and year, the year, or the decade. */
export function viewTitle(
  view: FxCalendarView,
  focused: Date,
  monthYear: Intl.DateTimeFormat,
): string {
  const decade = decadeStart(focused.getFullYear()) + 1;
  return {
    day: monthYear.format(focused),
    month: String(focused.getFullYear()),
    year: `${decade} – ${decade + 9}`,
  }[view];
}

/** First and last day covered by the view, to disable the navigation at `minDate` / `maxDate`. */
export function viewPeriod(view: FxCalendarView, focused: Date): [Date, Date] {
  const year = focused.getFullYear();
  const decade = decadeStart(year) + 1;
  return {
    day: [new Date(year, focused.getMonth(), 1), new Date(year, focused.getMonth() + 1, 0)] as [
      Date,
      Date,
    ],
    month: [new Date(year, 0, 1), new Date(year, 11, 31)] as [Date, Date],
    year: [new Date(decade, 0, 1), new Date(decade + 9, 11, 31)] as [Date, Date],
  }[view];
}

/** Disabled state and `aria-label` of the previous / next buttons. */
export function navigationState(
  view: FxCalendarView,
  focused: Date,
  limits: FxCalendarLimits,
  labels: FxLabels,
) {
  const [first, last] = viewPeriod(view, focused);
  const names = {
    day: [labels.previousMonth, labels.nextMonth],
    month: [labels.previousYear, labels.nextYear],
    year: [labels.previousDecade, labels.nextDecade],
  }[view];
  return {
    previousDisabled: !!limits.min && !isBefore(limits.min, first),
    nextDisabled: !!limits.max && !isAfter(limits.max, last),
    previousLabel: names[0],
    nextLabel: names[1],
  };
}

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
