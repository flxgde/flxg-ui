import { fxEquals, getPath } from '@flxgde/ui';
import { FxTableColumn } from './column';
import { FxDateMatchMode, dateFilterValue, matchesDate, isRangeShaped } from './table-date-match';

/**
 * Filter control of a column. `options` is a checkbox list (filter value: array of option values), `date` a
 * date picker (filter value: a `Date`, or an `FxDateRange` for `matchMode: 'between'`), `custom` renders an
 * `ng-template[fxFilter]`.
 */
export type FxFilterType = 'text' | 'boolean' | 'options' | 'date' | 'custom';

/**
 * `contains`: case-insensitive substring. `equals`: deep equality, `dataKey` aware. `in`: the cell value
 * equals one entry of an array filter value. Date modes compare by day (time ignored): `dateIs` (same day),
 * `dateBefore` / `dateAfter` (strictly before / after), `between` (inclusive range, an open end is unbounded).
 */
export type FxFilterMatchMode =
  'contains' | 'equals' | 'in' | 'dateIs' | 'dateBefore' | 'dateAfter' | 'between';

const DATE_MODES: readonly string[] = ['dateIs', 'dateBefore', 'dateAfter', 'between'];

/**
 * `null`, `undefined`, a blank string, an empty array and a range without dates are no filter; `false` and `0` are.
 * With a date column (without `filterFn`) the value must also have the shape its match mode needs, exactly like
 * `matchesDate`: a wrong-shaped value does not filter, so it is not active either.
 */
export function isFilterActive(
  value: unknown,
  column?: Pick<FxTableColumn, 'filter' | 'matchMode' | 'filterFn'>,
): boolean {
  const mode =
    column && !column.filterFn ? (column.matchMode ?? defaultMatchMode(column.filter)) : null;
  if (mode && DATE_MODES.includes(mode)) {
    return dateFilterValue(value, mode as FxDateMatchMode) !== null;
  }
  if (value === null || value === undefined) return false;
  // a non-array options filter filters nothing (see `matchesFilter`), so it is not active either
  if (mode === 'in' && !Array.isArray(value)) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (isRangeShaped(value)) return !!(value.start || value.end);
  return !(Array.isArray(value) && value.length === 0);
}

function contains(cell: unknown, needle: unknown, locale?: string): boolean {
  const text = (value: unknown) => String(value ?? '').toLocaleLowerCase(locale);
  return text(cell).includes(text(needle).trim());
}

function defaultMatchMode(filter: FxFilterType | undefined): FxFilterMatchMode {
  if (filter === 'date') return 'dateIs';
  return filter === 'text' ? 'contains' : filter === 'options' ? 'in' : 'equals';
}

/** Whether a cell value passes the filter value of its column (`filterFn` wins over `matchMode`). */
export function matchesFilter(
  cell: unknown,
  filter: unknown,
  column: Pick<FxTableColumn, 'filter' | 'matchMode' | 'filterFn' | 'dataKey'>,
  locale?: string,
): boolean {
  if (column.filterFn) return column.filterFn(cell, filter);
  const mode = column.matchMode ?? defaultMatchMode(column.filter);
  switch (mode) {
    case 'contains':
      return contains(cell, filter, locale);
    case 'in':
      // a non-array value (e.g. from a hand-edited storage) is no options filter: inactive
      return !Array.isArray(filter) || filter.some((f) => fxEquals(cell, f, column.dataKey));
    case 'dateIs':
    case 'dateBefore':
    case 'dateAfter':
    case 'between':
      return matchesDate(cell, filter, mode);
    default:
      return fxEquals(cell, filter, column.dataKey);
  }
}

/** Fields of the global filter without `globalFilterFields`: the value columns, `undefined` without any. */
export function defaultGlobalFields(columns: readonly FxTableColumn[]): string[] | undefined {
  const fields = columns.filter((column) => !column.type).map((column) => column.field);
  return fields.length ? fields : undefined;
}

/** Without columns and `globalFilterFields`, objects are skipped (they would be searched as `[object Object]`). */
const searchable = (value: unknown) =>
  value !== null && typeof value !== 'object' && typeof value !== 'function';

function matchesGlobal(
  row: unknown,
  fields: readonly string[] | undefined,
  needle: string,
  locale?: string,
): boolean {
  if (fields) {
    return fields.some((field) => contains(getPath(row, field), needle, locale));
  }
  const own = typeof row === 'object' && row !== null ? Object.values(row) : [row];
  return own.some((value) => searchable(value) && contains(value, needle, locale));
}

/**
 * Rows that pass every active column filter (all must match) and the global filter (any of `globalFields`
 * contains the text; `undefined` = all primitive properties of the row; object values are skipped).
 */
export function filterRows<T>(
  rows: readonly T[],
  columns: readonly FxTableColumn<T>[],
  filters: Record<string, unknown> | undefined,
  globalFilter: string | undefined,
  globalFields: readonly string[] | undefined,
  locale?: string,
): readonly T[] {
  const active = columns.filter((column) => isFilterActive(filters?.[column.field], column));
  const needle = globalFilter?.trim();
  if (!active.length && !needle) return rows;
  return rows.filter(
    (row) =>
      active.every((column) =>
        matchesFilter(getPath(row, column.field), filters?.[column.field], column, locale),
      ) &&
      (!needle || matchesGlobal(row, globalFields, needle, locale)),
  );
}
