import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxSpinner } from '@flxg/ui/spinner';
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
  template: `
    @if (row().node.loading) {
      <span class="inline-flex size-7 shrink-0 items-center justify-center">
        <fx-spinner size="1rem" />
      </span>
    } @else if (row().expandable) {
      <button
        type="button"
        tabindex="-1"
        aria-hidden="true"
        [class]="toggleClass"
        (click)="onToggle($event)"
      >
        <svg
          [class]="chevronClass + (row().expanded ? ' rotate-90' : ' rtl:-scale-x-100')"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 3.5 10.5 8 6 12.5"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    } @else {
      <span class="size-7 shrink-0" aria-hidden="true"></span>
    }
    @if (row().checkbox) {
      <fx-checkbox
        [aria-label]="labels.selectRow"
        [value]="row().checkState === 'checked'"
        [indeterminate]="row().checkState === 'partial'"
        [disabled]="!row().selectable"
        (valueChange)="row().select()"
      />
    }
    <ng-content />
  `,
})
export class FxTreeTableToggler {
  protected readonly labels = injectFxConfig().labels;
  protected readonly toggleClass = TREE_TABLE_TOGGLE;
  protected readonly chevronClass = TREE_TABLE_CHEVRON;

  /** The row (`let-row` of the `fxTreeTableRow` template). */
  readonly row = input.required<FxTreeTableRow>();

  protected onToggle(event: Event): void {
    event.stopPropagation();
    this.row().toggle();
  }
}
