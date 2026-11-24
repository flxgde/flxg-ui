import { fxEquals } from '@flxg/ui';
import { FxTableColumn } from './column';
import { resolveField } from './table-field';

/** Filter control of a column. `custom` renders an `ng-template[fxFilter]`. */
export type FxFilterType = 'text' | 'boolean' | 'custom';

/**
 * `contains`: case-insensitive substring. `equals`: deep equality, `dataKey` aware. `in`: the cell value
 * equals one entry of an array filter value.
 */
export type FxFilterMatchMode = 'contains' | 'equals' | 'in';

/** `null`, `undefined`, a blank string and an empty array are no filter; `false` and `0` are. */
export function isFilterActive(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  return !(Array.isArray(value) && value.length === 0);
}

function contains(cell: unknown, needle: unknown, locale?: string): boolean {
  const text = (value: unknown) => String(value ?? '').toLocaleLowerCase(locale);
  return text(cell).includes(text(needle).trim());
}

/** Whether a cell value passes the filter value of its column (`filterFn` wins over `matchMode`). */
export function matchesFilter(
  cell: unknown,
  filter: unknown,
  column: Pick<FxTableColumn, 'filter' | 'matchMode' | 'filterFn' | 'dataKey'>,
  locale?: string,
): boolean {
  if (column.filterFn) return column.filterFn(cell, filter);
  switch (column.matchMode ?? (column.filter === 'text' ? 'contains' : 'equals')) {
    case 'contains':
      return contains(cell, filter, locale);
    case 'in':
      return Array.isArray(filter) && filter.some((f) => fxEquals(cell, f, column.dataKey));
    default:
      return fxEquals(cell, filter, column.dataKey);
  }
}

/**
 * Rows that pass every active column filter (all must match) and the global filter (any of `globalFields`
 * contains the text; default: all columns).
 */
export function filterRows<T>(
  rows: readonly T[],
  columns: readonly FxTableColumn<T>[],
  filters: Record<string, unknown> | undefined,
  globalFilter: string | undefined,
  globalFields: readonly string[] | undefined,
  locale?: string,
): readonly T[] {
  const active = columns.filter((column) => isFilterActive(filters?.[column.field]));
  const needle = globalFilter?.trim();
  if (!active.length && !needle) return rows;
  const fields =
    globalFields ?? columns.filter((column) => !column.type).map((column) => column.field);
  return rows.filter(
    (row) =>
      active.every((column) =>
        matchesFilter(resolveField(row, column.field), filters![column.field], column, locale),
      ) &&
      (!needle || fields.some((field) => contains(resolveField(row, field), needle, locale))),
  );
}
