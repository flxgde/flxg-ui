import { FxDateRange } from '@flxgde/ui/datepicker';

/** Strings that count as ISO dates; anything else (`01.02.2026`) is locale-dependent in `new Date` and no date. */
const ISO_START = /^\d{4}-\d{2}-\d{2}([T ]|$)/;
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
    if (parts) {
      const [year, month, day] = [+parts[1], +parts[2] - 1, +parts[3]];
      date = new Date(year, month, day);
      // `new Date(2026, 1, 30)` rolls over to March: an impossible day is no date
      if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
        return null;
      }
    } else if (ISO_START.test(value.trim())) {
      date = new Date(value);
    } else {
      return null;
    }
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

const isSet = (value: unknown) => value !== null && value !== undefined;

/**
 * The range of a filter value with real dates; `null` when the value is no range or a side that is set cannot be
 * parsed (a half-broken range is wrong-shaped, not open).
 */
function toDateRange(value: unknown): FxDateRange | null {
  if (!isRangeShaped(value)) return null;
  const range = { start: toDate(value.start), end: toDate(value.end) };
  const broken = (isSet(value.start) && !range.start) || (isSet(value.end) && !range.end);
  return broken ? null : range;
}

const dayNumber = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** The date match modes; both sides are compared by day (time ignored). */
export type FxDateMatchMode = 'dateIs' | 'dateBefore' | 'dateAfter' | 'between';

/**
 * The usable filter value of a date filter: a range (at least one side) for `between`, a day otherwise. `null`
 * when the value has the wrong shape (e.g. a range for `dateIs`, a single date for `between`, an unparsable
 * string or a half-broken range) or is empty: that is no filter.
 */
export function dateFilterValue(filter: unknown, mode: FxDateMatchMode): FxDateRange | Date | null {
  if (mode === 'between') {
    const range = toDateRange(filter);
    return range && (range.start || range.end) ? range : null;
  }
  return isRangeShaped(filter) ? null : toDate(filter);
}

/**
 * Whether a cell passes a date filter. A cell that is no valid date never matches. A filter value of the wrong
 * shape is no filter and lets every row pass (see `dateFilterValue`). A range without `start` / `end` is open on
 * that side.
 */
export function matchesDate(cell: unknown, filter: unknown, mode: FxDateMatchMode): boolean {
  const wanted = dateFilterValue(filter, mode);
  if (!wanted) return true;
  const day = toDate(cell);
  if (!day) return false;
  const a = dayNumber(day);
  if (!(wanted instanceof Date)) {
    return (
      (!wanted.start || a >= dayNumber(wanted.start)) && (!wanted.end || a <= dayNumber(wanted.end))
    );
  }
  const b = dayNumber(wanted);
  return mode === 'dateIs' ? a === b : mode === 'dateBefore' ? a < b : a > b;
}
