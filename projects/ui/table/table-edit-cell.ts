/** The editable cell as the table sees it (implemented by `FxEditableCell`; part of the `FxTable` base chain, not for direct use). */
export interface FxEditCell {
  /** Ends the edit: `completed` commits, otherwise the value is restored. */
  finish(completed: boolean, event?: Event, restoreFocus?: boolean): void;
}
