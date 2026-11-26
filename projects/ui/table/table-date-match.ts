import { FxDateRange } from '@flxg/ui/datepicker';

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A `Date`, ISO string or timestamp as a `Date`; anything else (and an invalid date) gives `null`.
 * A date-only string (`2026-01-31`) is a local day, not UTC midnight, so it never shifts to the day before.
 */
export function toDate(value: unknown): Date | null {
  let date: Date;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'number') {
    date = new Date(value);
  } else if (typeof value === 'string') {
    const parts = DATE_ONLY.exec(value.trim());
    date = parts ? new Date(+parts[1], +parts[2] - 1, +parts[3]) : new Date(value);
  } else {
    return null;
  }
  return isNaN(date.getTime()) ? null : date;
}

/** Whether the value looks like a range (`{ start, end }`, also with ISO strings after a storage restore). */
export function isRangeShaped(value: unknown): value is { start: unknown; end: unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    !(value instanceof Date) &&
    'start' in value &&
    'end' in value
  );
}

/** The range of a filter value with real dates; `null` when the value is no range. */
export function toDateRange(value: unknown): FxDateRange | null {
  return isRangeShaped(value) ? { start: toDate(value.start), end: toDate(value.end) } : null;
}

const dayNumber = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** The date match modes; both sides are compared by day (time ignored). */
export type FxDateMatchMode = 'dateIs' | 'dateBefore' | 'dateAfter' | 'between';

/**
 * Whether a cell passes a date filter. A cell that is no valid date never matches. A filter value of the wrong
 * shape (e.g. a range for `dateIs`, an unparsable string) is no filter and lets every row pass. A range without
 * `start` / `end` is open on that side.
 */
export function matchesDate(cell: unknown, filter: unknown, mode: FxDateMatchMode): boolean {
  if (mode === 'between') {
    const range = toDateRange(filter);
    if (!range || (!range.start && !range.end)) return true;
    const day = toDate(cell);
    if (!day) return false;
    return (
      (!range.start || dayNumber(day) >= dayNumber(range.start)) &&
      (!range.end || dayNumber(day) <= dayNumber(range.end))
    );
  }
  const wanted = isRangeShaped(filter) ? null : toDate(filter);
  if (!wanted) return true;
  const day = toDate(cell);
  if (!day) return false;
  const [a, b] = [dayNumber(day), dayNumber(wanted)];
  return mode === 'dateIs' ? a === b : mode === 'dateBefore' ? a < b : a > b;
}
