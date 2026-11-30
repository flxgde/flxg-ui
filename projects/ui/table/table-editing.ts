import { Directive, output, signal } from '@angular/core';
import { FxEditCell } from './table-edit-cell';
import { FxTableEditEvent } from './table-edit-event';
import { FxTableExpansion } from './table-expansion';

/**
 * Cell editing of `FxTable`: which cell is in edit mode, and the three edit events.
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableEditing<T> extends FxTableExpansion<T> {
  /** A cell (`td[fxEditableCell]`) switched to its editor. */
  readonly editInit = output<FxTableEditEvent<T>>();
  /** The edit was committed (Enter, Tab, click outside, another cell opened, or the cell left the page while editing: `index` is `-1`). The row already holds the value. */
  readonly editComplete = output<FxTableEditEvent<T>>();
  /** The edit was cancelled with Escape; the row holds the value from before the edit again. */
  readonly editCancel = output<FxTableEditEvent<T>>();

  private readonly editing = signal<FxEditCell | null>(null);

  protected isEditing(cell: FxEditCell): boolean {
    return this.editing() === cell;
  }

  /** Opens `cell`; a cell that is still being edited is committed first. */
  protected beginEdit(cell: FxEditCell, event: FxTableEditEvent<T>): void {
    this.editing()?.finish(true, event.originalEvent, false);
    this.editing.set(cell);
    this.editInit.emit(event);
  }

  protected endEdit(cell: FxEditCell, completed: boolean, event: FxTableEditEvent<T>): void {
    if (this.editing() !== cell) return;
    this.editing.set(null);
    (completed ? this.editComplete : this.editCancel).emit(event);
  }
}
