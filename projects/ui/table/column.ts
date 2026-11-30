import { FxOptionAccessor } from '@flxgde/ui';
import { FxFilterMatchMode, FxFilterType } from './table-filter';

/**
 * Column definition of config mode (`<fx-table [columns]="columns">`).
 *
 * ```ts
 * const columns: FxTableColumn<User>[] = [
 *   { field: 'name', header: 'Name' },
 *   { field: 'address.city', header: 'City', align: 'end', width: '10rem' },
 * ];
 * ```
 */
export interface FxTableColumn<T = unknown> {
  /**
   * Special column: `selection` renders a checkbox per row (and a select-all checkbox in the header with
   * `selectionMode="multiple"`), `expansion` an expand / collapse button (needs `fxRowExpansion` and `dataKey`).
   * For these `field` is only the unique key of the column; they get a width of `3rem` unless `width` is set.
   */
  type?: 'selection' | 'expansion';
  /** Unique key of the column and the (dotted) path of the cell value in the row, e.g. `address.city`. */
  field: Extract<keyof T, string> | (string & {});
  /** Header text; defaults to `field`. */
  header?: string;
  /** Any CSS width of the column. */
  width?: string;
  /** Horizontal alignment of header and cells; default `start`. */
  align?: 'start' | 'center' | 'end';
  /**
   * Makes the cells editable (click, Enter or F2): the editor is the `ng-template[fxColumnEditor="field"]`; without
   * one the column stays read-only. Not for `selection` / `expansion` columns. Events: `editInit`, `editComplete`, `editCancel`.
   */
  editable?: boolean;
  /** Makes the header a sort button (`aria-sort`, sort icon); sorts by `field`. */
  sortable?: boolean;
  /**
   * Adds a filter button with a popover to the header: `text` (input), `boolean` (yes / no / all), `options`
   * (checkbox list of `filterOptions`, match mode `in`), `date` (date picker, see below) or `custom` (an `ng-template[fxFilter="field"]`).
   * The filter value lives in `state.filters[field]`.
   *
   * `options`: the cell value is compared with the selected option values via `fxEquals` (`dataKey` only when both
   * sides are objects), so the cell shape must match the option value (`optionValue: 'id'` needs the id in the cell,
   * object options need the object). Array cells (e.g. tags) are not supported by `in` – use `custom` with a
   * `filterFn`. A selected value that is no longer in `filterOptions` keeps filtering but is not shown; "Clear" /
   * "Clear all" removes it. A restored state whose value is not an array is not a valid options filter (ignored).
   *
   * `date`: match mode `dateIs` (default, same day), `dateBefore`, `dateAfter` or `between` (range picker, filter
   * value `FxDateRange`, an open end is unbounded). Days are compared without time; cells may be `Date`s, ISO
   * strings (a date-only string is a local day) or timestamps, anything else never matches. After a `stateStorage`
   * restore the filter value comes back as an ISO string / `{ start: string, end: string }`, which is accepted.
   *
   * After a `stateStorage` restore, filter values are raw JSON: a custom `filterFn` receives e.g. an ISO string
   * instead of a `Date`.
   */
  filter?: FxFilterType;
  /** How the filter value is compared with the cell value; default `contains` for `text`, `in` for `options`, `dateIs` for `date`, otherwise `equals`. */
  matchMode?: FxFilterMatchMode;
  /** Replaces the match mode: `(cellValue, filterValue) => boolean`. */
  // Method syntax so `(value: string, filter: Date) => …` is assignable.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filterFn?(value: any, filter: any): boolean;
  /** Identifying property of object cell values for `equals` and `in` (like `dataKey` of the select). */
  dataKey?: string;
  /** Choices of an `options` filter: values or objects, like `options` of the select. */
  filterOptions?: readonly unknown[];
  /** Label of an option of `filterOptions` (key, dot path or function); default `label` / the value itself. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  optionLabel?: FxOptionAccessor<any, string>;
  /** Value of an option (stored in the filter array); default `value` of objects without `optionLabel`, else the option. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  optionValue?: FxOptionAccessor<any, unknown>;
}
