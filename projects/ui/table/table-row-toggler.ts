import { Directive, inject, input } from '@angular/core';
import { FX_TABLE } from './table-api';

/**
 * Turns a button of a custom row into the expand / collapse toggle of `row` (PrimeNG: `pRowToggler`): click
 * toggles, `aria-expanded` and `aria-controls` are set. Needs `dataKey` on the table; hidden for rows without a
 * key. Give the button an accessible name (`aria-label`).
 *
 * ```html
 * <button type="button" [fxRowToggler]="order" aria-label="Show items">...</button>
 * ```
 */
@Directive({
  selector: '[fxRowToggler]',
  host: {
    '[attr.aria-expanded]': 'table.isExpanded(row())',
    '[attr.aria-controls]': 'table.isExpanded(row()) ? table.detailId(row()) : null',
    '[hidden]': 'table.rowKey(row()) === undefined',
    '(click)': 'table.toggleExpanded(row())',
  },
})
export class FxRowToggler {
  protected readonly table = inject(FX_TABLE);

  /** The row to expand. */
  readonly row = input.required<unknown>({ alias: 'fxRowToggler' });
}
