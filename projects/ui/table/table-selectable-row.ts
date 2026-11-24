import { Directive, computed, contentChildren, inject, input } from '@angular/core';
import { FX_TABLE } from './table-api';
import { FxTableCheckbox } from './table-checkbox';

/**
 * Makes a `tr` of a custom row (`fxTableRow`) selectable (PrimeNG: `pSelectableRow`): `aria-selected`, hover and
 * selected styles, click and Enter / Space toggle it, with the same rules as config mode (clicks on controls
 * and text selections are ignored). The row is only focusable (`tabindex="0"`) without an `fx-table-checkbox`
 * inside. Does nothing without `selectionMode` on the table.
 *
 * ```html
 * <tr [fxSelectableRow]="user"><td><fx-table-checkbox [row]="user" /></td></tr>
 * ```
 */
@Directive({
  selector: 'tr[fxSelectableRow]',
  host: {
    '[class]': 'table.rowClass(row())',
    '[attr.aria-selected]': 'table.selectionMode() ? table.isSelected(row()) : null',
    '[attr.tabindex]': 'focusable() ? 0 : null',
    '(click)': 'table.onRowClick($event, row())',
    '(keydown)': 'table.onRowKey($event, row())',
  },
})
export class FxSelectableRow {
  protected readonly table = inject(FX_TABLE);
  private readonly checkboxes = contentChildren(FxTableCheckbox, { descendants: true });

  /** The row of this `tr`. */
  readonly row = input.required<unknown>({ alias: 'fxSelectableRow' });

  protected readonly focusable = computed(
    () => this.table.rowClickable() && this.checkboxes().length === 0,
  );
}
