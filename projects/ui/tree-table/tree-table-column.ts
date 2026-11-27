/**
 * Column of `<fx-tree-table [columns]>`. The cell value is read from `node.data` by the (dotted) `field`;
 * the first column holds the toggler.
 *
 * ```ts
 * const columns: FxTreeTableColumn[] = [
 *   { field: 'name', header: 'Name' },
 *   { field: 'size', header: 'Size', width: '8rem' },
 * ];
 * ```
 */
export interface FxTreeTableColumn {
  /** Path of the cell value in `node.data`, e.g. `size` or `owner.name`. */
  field: string;
  header: string;
  /** Any CSS width. */
  width?: string;
}
