/** Payload of the table's `editInit`, `editComplete` and `editCancel` outputs (PrimeNG: `{ field, data, originalEvent, index }`). */
export interface FxTableEditEvent<T = unknown> {
  /** The row of the edited cell (PrimeNG: `data`). */
  // `any` so `$event.row.name` type checks without a cast.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  row: T extends unknown ? any : never;
  /** The `fxEditableCellField` of the cell, if set. */
  field: string | undefined;
  /**
   * Index of the row within the current page (the `index` of the row template); `-1` when the row is no longer on
   * the page (e.g. a page change or filter removed the cell while editing: `editComplete` is emitted then).
   */
  index: number;
  /** The click or key event that opened or closed the editor; missing when the cell was removed while editing. */
  originalEvent?: Event;
}
