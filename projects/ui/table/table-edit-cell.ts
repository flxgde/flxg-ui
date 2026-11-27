/** The editable cell as the table sees it (internal, not exported from the entry point). */
export interface FxEditCell {
  /** Ends the edit: `completed` commits, otherwise the value is restored. */
  finish(completed: boolean, event?: Event, restoreFocus?: boolean): void;
}
