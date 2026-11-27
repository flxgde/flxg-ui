/** Payload of the table's `editInit`, `editComplete` and `editCancel` outputs (PrimeNG: `{ field, data, originalEvent, index }`). */
export interface FxTableEditEvent<T = unknown> {
  /** The row of the edited cell (PrimeNG: `data`). */
  // `any` so `$event.row.name` type checks without a cast.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  row: T extends unknown ? any : never;
  /** The `fxEditableCellField` of the cell, if set. */
  field: string | undefined;
  /** Index of the row within the current page (the `index` of the row template). */
  index: number;
  /** The click or key event that opened or closed the editor; missing when the cell was removed while editing. */
  originalEvent?: Event;
}

/** The editable cell as the table sees it (not part of the public API). */
export interface FxEditCell {
  /** Ends the edit: `completed` commits, otherwise the value is restored. */
  finish(completed: boolean, event?: Event, restoreFocus?: boolean): void;
}
