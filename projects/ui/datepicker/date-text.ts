import { FxCalendarSelectionMode } from './calendar-selection';
import { formatDate, parseDate } from './date-format';
import { FxDateToken } from './date-pattern';
import { FxDateRange } from './date-range';
import { isWithin, startOfDay, withTime as atTime } from './date-utils';

const RANGE_SEPARATOR = ' - ';

/** The text shown in the input for a value; `null` and values of the wrong kind give an empty string. */
export function formatValue(
  value: Date | FxDateRange | null,
  tokens: readonly FxDateToken[],
): string {
  if (value === null) {
    return '';
  }
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? '' : formatDate(value, tokens);
  }
  const start = value.start ? formatDate(value.start, tokens) : '';
  return value.end ? `${start}${RANGE_SEPARATOR}${formatDate(value.end, tokens)}` : start;
}

/**
 * Parses typed text into a value. Range text is `start - end` (a lone start is allowed, a swapped range is
 * put in order). Returns `undefined` when the text is not a valid date or lies outside `min` / `max`.
 */
export function parseValue(
  text: string,
  tokens: readonly FxDateToken[],
  mode: FxCalendarSelectionMode,
  limits: { min: Date | null; max: Date | null },
): Date | FxDateRange | undefined {
  const parts = mode === 'range' ? text.split(/\s+[-–]\s+/) : [text];
  if (parts.length > 2) {
    return undefined;
  }
  const dates = parts.map((part) => parseDate(part, tokens));
  if (dates.some((date) => !date || !isWithin(date, limits.min, limits.max))) {
    return undefined;
  }
  if (mode === 'single') {
    return dates[0]!;
  }
  const [start, end = null] = dates as [Date, Date | undefined];
  return end && end < start ? { start: end, end: start } : { start, end };
}

/** The value of the "Today" button: now (with time), or today at midnight; a range starts today. */
export function todayValue(
  mode: FxCalendarSelectionMode,
  includeTime: boolean,
): Date | FxDateRange {
  const now = new Date();
  const today = startOfDay(now);
  if (mode === 'range') {
    return { start: today, end: null };
  }
  return includeTime ? atTime(now, now.getHours(), now.getMinutes()) : today;
}
