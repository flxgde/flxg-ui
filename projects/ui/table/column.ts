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
  /** Unique key of the column and the (dotted) path of the cell value in the row, e.g. `address.city`. */
  field: Extract<keyof T, string> | (string & {});
  /** Header text; defaults to `field`. */
  header?: string;
  /** Any CSS width of the column. */
  width?: string;
  /** Horizontal alignment of header and cells; default `start`. */
  align?: 'start' | 'center' | 'end';
  /** Makes the header a sort button (`aria-sort`, sort icon); sorts by `field`. */
  sortable?: boolean;
  /**
   * Adds a filter button with a popover to the header: `text` (input), `boolean` (yes / no / all) or `custom`
   * (an `ng-template[fxFilter="field"]`). The filter value lives in `state.filters[field]`.
   */
  filter?: FxFilterType;
  /** How the filter value is compared with the cell value; default `contains` for `text`, otherwise `equals`. */
  matchMode?: FxFilterMatchMode;
  /** Replaces the match mode: `(cellValue, filterValue) => boolean`. */
  // Method syntax so `(value: string, filter: Date) => …` is assignable.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  filterFn?(value: any, filter: any): boolean;
  /** Identifying property of object cell values for `equals` and `in` (like `dataKey` of the select). */
  dataKey?: string;
}
