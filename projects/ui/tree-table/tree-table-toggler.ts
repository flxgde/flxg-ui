import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxSpinner } from '@flxgde/ui/spinner';
import { FxTreeTableRow } from './tree-table-row';
import { TREE_TABLE_CHEVRON, TREE_TABLE_TOGGLE } from './tree-table.styles';

/**
 * Indent, expand chevron (a spinner while `node.loading`) and, with `selectionMode="checkbox"`, the checkbox of
 * a row (PrimeNG: `p-treeTableToggler` + `p-treeTableCheckbox`). Put it in the cell of the tree column; the
 * projected content is the cell text. The chevron is decorative: keyboard users expand with Right / Left on the row.
 * CSS variable: `--fx-tree-table-indent` (indent per level, default `1.25rem`).
 *
 * ```html
 * <fx-tree-table-toggler [row]="row">{{ row.node.label }}</fx-tree-table-toggler>
 * ```
 */
@Component({
  selector: 'fx-tree-table-toggler',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox, FxSpinner],
  host: {
    class: 'inline-flex items-center gap-1 align-middle',
    '[style.margin-inline-start]':
      '"calc(" + (row().level - 1) + " * var(--fx-tree-table-indent, 1.25rem))"',
  },
  templateUrl: './tree-table-toggler.html',
})
export class FxTreeTableToggler {
  protected readonly labels = injectFxConfig().labels;
  protected readonly toggleClass = TREE_TABLE_TOGGLE;
  protected readonly chevronClass = TREE_TABLE_CHEVRON;

  /** The row (`let-row` of the `fxTreeTableRow` template). */
  readonly row = input.required<FxTreeTableRow>();

  protected readonly checkboxLabel = computed(() => {
    const name = this.row().name;
    return name ? `${this.labels.selectRow}: ${name}` : this.labels.selectRow;
  });

  /** Toggles the row and puts the focus on it (the chevron itself is not focusable). */
  protected onToggle(event: Event): void {
    event.stopPropagation();
    (event.currentTarget as Element).closest('tr')?.focus();
    this.row().toggle();
  }
}
