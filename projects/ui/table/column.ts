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
}
