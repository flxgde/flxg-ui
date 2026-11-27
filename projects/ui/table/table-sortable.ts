import { Directive, computed, input } from '@angular/core';
import { injectTable } from './table-api';
import { fromInteractive } from './table-interactive';
import { TABLE_SORTABLE_CELL } from './table.styles';

/**
 * Makes a header cell of a custom header (`fxTableHeader`) sort by `field` (PrimeNG: `pSortableColumn`): click,
 * Enter / Space, `aria-sort`, ctrl / meta click for multi sort (with `additiveSort` every click, Enter or Space
 * adds). Clicks on controls inside the cell (a filter button) do not sort. Put `fx-table-sort-icon` inside to show
 * the direction.
 *
 * ```html
 * <th fxSortable="name">Name <fx-table-sort-icon /></th>
 * ```
 */
@Directive({
  selector: 'th[fxSortable]',
  host: {
    '[class]': 'styles',
    '[attr.aria-sort]': 'ariaSort()',
    tabindex: '0',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKey($event)',
  },
})
export class FxSortable {
  private readonly table = injectTable();
  protected readonly styles = TABLE_SORTABLE_CELL;

  /** The `field` to sort by. */
  readonly field = input.required<string>({ alias: 'fxSortable' });

  protected readonly ariaSort = computed(() => {
    const order = this.table.sortOrder(this.field());
    return order === 1 ? 'ascending' : order === -1 ? 'descending' : 'none';
  });

  protected onClick(event: MouseEvent): void {
    if (!fromInteractive(event)) this.table.toggleSort(this.field(), event);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' '))
      return;
    event.preventDefault();
    this.table.toggleSort(this.field(), event);
  }
}
