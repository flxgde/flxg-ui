import { FxCalendarCell } from './calendar-cell';
import { calendarDays } from './calendar-days';
import { FxDateRange } from './date-range';
import { isAfter, isBefore, isWithin, sameDay } from './date-utils';

/** One day button of the day grid. */
export interface FxCalendarDay {
  date: Date;
  time: number;
  label: number;
  ariaLabel: string;
  outside: boolean;
  disabled: boolean;
  /** First or last day of the selection, or the single day: drawn filled. */
  selected: boolean;
  /** Every day of the selection, including the days between the ends of a range. */
  ariaSelected: boolean;
  today: boolean;
  tabbable: boolean;
  range: 'start' | 'middle' | 'end' | null;
}

export interface FxCalendarLimits {
  min: Date | null;
  max: Date | null;
}

export interface FxCalendarSelection {
  single: Date | null;
  range: FxDateRange | null;
  /** End of the preview range while only `start` is picked. */
  hover: Date | null;
}

/** The 6×7 day cells of the month of `focused`. */
export function buildDayCells(
  focused: Date,
  firstDayOfWeek: number,
  selection: FxCalendarSelection,
  limits: FxCalendarLimits,
  format: (date: Date) => string,
): FxCalendarDay[][] {
  const { single, range, hover } = selection;
  const rangeStart = range?.start ?? null;
  const rangeEnd = range?.end ?? (rangeStart ? hover : null);
  const [first, last] =
    rangeStart && rangeEnd && isAfter(rangeStart, rangeEnd)
      ? [rangeEnd, rangeStart]
      : [rangeStart, rangeEnd];
  const today = new Date();
  const picked = range?.start && range.end ? ([range.start, range.end] as const) : null;
  return calendarDays(focused.getFullYear(), focused.getMonth(), firstDayOfWeek).map((week) =>
    week.map((date) => {
      const inRange = !!first && !!last && isWithin(date, first, last);
      const selected =
        sameDay(date, single) || sameDay(date, range?.start) || sameDay(date, range?.end);
      return {
        date,
        time: date.getTime(),
        label: date.getDate(),
        ariaLabel: format(date),
        outside: date.getMonth() !== focused.getMonth(),
        disabled: !isWithin(date, limits.min, limits.max),
        selected,
        ariaSelected: selected || (!!picked && isWithin(date, picked[0], picked[1])),
        today: sameDay(date, today),
        tabbable: sameDay(date, focused),
        range: !inRange || sameDay(first, last) ? null : rangeMark(date, first, last),
      };
    }),
  );
}

function rangeMark(date: Date, first: Date | null, last: Date | null): FxCalendarDay['range'] {
  return sameDay(date, first) ? 'start' : sameDay(date, last) ? 'end' : 'middle';
}

/** The 12 months of the year of `focused`. */
export function buildMonthCells(
  focused: Date,
  selected: Date | null,
  limits: FxCalendarLimits,
  locale: string | undefined,
): FxCalendarCell[] {
  const year = focused.getFullYear();
  const short = new Intl.DateTimeFormat(locale, { month: 'short' });
  const long = new Intl.DateTimeFormat(locale, { month: 'long' });
  const today = new Date();
  return Array.from({ length: 12 }, (_, month) => ({
    value: month,
    label: short.format(new Date(year, month, 1)),
    ariaLabel: long.format(new Date(year, month, 1)),
    selected: selected?.getFullYear() === year && selected.getMonth() === month,
    disabled:
      !!(limits.min && isBefore(new Date(year, month + 1, 0), limits.min)) ||
      !!(limits.max && isAfter(new Date(year, month, 1), limits.max)),
    current: today.getFullYear() === year && today.getMonth() === month,
  }));
}

/** First year of the decade view: the decade of `year` plus the last year of the decade before. */
export function decadeStart(year: number): number {
  return Math.floor(year / 10) * 10 - 1;
}

/** 12 years: the decade of `focused` and one year of each neighbouring decade. */
export function buildYearCells(
  focused: Date,
  selected: Date | null,
  limits: FxCalendarLimits,
): FxCalendarCell[] {
  const start = decadeStart(focused.getFullYear());
  const today = new Date().getFullYear();
  return Array.from({ length: 12 }, (_, i) => ({
    value: start + i,
    label: String(start + i),
    selected: selected?.getFullYear() === start + i,
    disabled:
      (!!limits.min && start + i < limits.min.getFullYear()) ||
      (!!limits.max && start + i > limits.max.getFullYear()),
    current: today === start + i,
    muted: i === 0 || i === 11,
  }));
}
