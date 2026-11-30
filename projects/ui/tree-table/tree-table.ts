import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  contentChild,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FxTreeNode, injectFxConfig } from '@flxg/ui';
import { FxCheckState, FxFlatNode, checkStates, flattenTree, getPath } from '@flxg/ui/private';
import { FxSpinner } from '@flxg/ui/spinner';
import { TABLE_ROW_SELECTABLE, TABLE_ROW_SELECTED } from '@flxg/ui/table';
import { treeKeyAction } from '@flxg/ui/tree';
import { FxTreeTableColumn } from './tree-table-column';
import { FxTreeTableHeader } from './tree-table-header';
import { FxTreeTableNodeEvent, FxTreeTableRow } from './tree-table-row';
import { FxTreeTableSelection, buildRow, nextSelection } from './tree-table-rows';
import { FxTreeTableRowTemplate } from './tree-table-row-template';
import { ignoresRowClick, ignoresRowKey, selectionList } from './tree-table-selection';
import { FxTreeTableToggler } from './tree-table-toggler';
import { TREE_TABLE_ROW, TREE_TABLE_STYLES } from './tree-table.styles';

const NO_STATES = new Map<string, FxCheckState>();

/**
 * A tree in table form (PrimeNG: `p-treeTable`): a native `<table role="treegrid">` whose rows are the visible
 * nodes. Columns come from `columns` (the first holds the toggler) or from `fxTreeTableRow` /
 * `fxTreeTableHeader` templates. Expansion is the `[(expandedKeys)]` model, nodes are never mutated.
 *
 * Keyboard (row focus, one tab stop; the checkboxes and the chevron are not in the tab order): Up / Down / Home /
 * End move between rows, Right expands (then moves to the first child), Left collapses (then moves to the parent),
 * Enter / Space selects or checks. Lazy loading: a node with `leaf: false` is expandable, load its children on
 * `nodeExpand`. No sorting, paging, filtering or scrolling.
 *
 * ```html
 * <fx-tree-table [value]="files" [columns]="columns" [(expandedKeys)]="expanded" aria-label="Files" />
 * ```
 *
 * CSS variables: `--fx-tree-table-indent`, plus the `--fx-table-*` variables of `fx-table`.
 */
@Component({
  selector: 'fx-tree-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, FxSpinner, FxTreeTableToggler],
  host: { class: 'block w-full' },
  templateUrl: './tree-table.html',
})
export class FxTreeTable {
  protected readonly config = injectFxConfig();
  protected readonly styles = TREE_TABLE_STYLES;
  protected readonly getPath = getPath;
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly activeKey = signal<string | null>(null);

  /** The root nodes. */
  readonly value = input<readonly FxTreeNode[] | null | undefined>();
  /** Columns of config mode; ignored when an `fxTreeTableRow` template is given. */
  readonly columns = input<readonly FxTreeTableColumn[]>([]);
  /** Expansion by node key (`true` / `false`); falls back to `node.expanded`. */
  readonly expandedKeys = model<Record<string, boolean>>({});
  /** `single` selects on click, `checkbox` shows a checkbox with checked / partial parents. */
  readonly selectionMode = input<'single' | 'checkbox'>();
  /** `single`: the node (or `null`); `checkbox`: an array of nodes. */
  readonly selection = model<FxTreeTableSelection>(null);
  /** Dims the rows (`aria-busy`); without rows a spinner is shown. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Text without rows; defaults to `labels.noRecords`. */
  readonly emptyMessage = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly nodeExpand = output<FxTreeTableNodeEvent>();
  readonly nodeCollapse = output<FxTreeTableNodeEvent>();
  /** A node was selected (`single`) or checked (`checkbox`): the clicked row only, also in `checkbox` mode. */
  readonly nodeSelect = output<FxTreeTableNodeEvent>();
  /** A node was unselected or unchecked by the user. */
  readonly nodeUnselect = output<FxTreeTableNodeEvent>();

  protected readonly headerTemplate = contentChild(FxTreeTableHeader);
  protected readonly rowTemplate = contentChild(FxTreeTableRowTemplate);

  private readonly flat = computed(() => flattenTree(this.value(), this.expandedKeys()));
  private readonly states = computed(() =>
    this.selectionMode() === 'checkbox'
      ? checkStates(this.value() ?? [], selectionList(this.selection()))
      : NO_STATES,
  );
  protected readonly rows = computed(() => this.flat().map((flat) => this.toRow(flat)));
  protected readonly focusKey = computed(() => {
    const key = this.activeKey();
    return this.flat().some((f) => f.key === key) ? key : (this.flat()[0]?.key ?? null);
  });

  private toRow(flat: FxFlatNode): FxTreeTableRow {
    return buildRow(flat, {
      mode: this.selectionMode(),
      states: this.states(),
      selection: this.selection(),
      nameField: this.columns()[0]?.field,
      toggle: (f) => this.toggle(f),
      select: (row) => this.select(row),
    });
  }

  private toggle(flat: FxFlatNode): void {
    if (!flat.expandable) return;
    this.expandedKeys.update((keys) => ({ ...keys, [flat.key]: !flat.expanded }));
    (flat.expanded ? this.nodeCollapse : this.nodeExpand).emit({ node: flat.node });
  }

  private select(row: FxTreeTableRow): void {
    const mode = this.selectionMode();
    if (!row.selectable || !mode) return;
    this.selection.set(nextSelection(mode, this.value() ?? [], row, this.selection()));
    (row.selected ? this.nodeUnselect : this.nodeSelect).emit({ node: row.node });
  }

  protected rowClass(row: FxTreeTableRow): string {
    if (row.selected) return TABLE_ROW_SELECTED;
    return this.selectionMode() === 'single' ? TABLE_ROW_SELECTABLE : TREE_TABLE_ROW;
  }

  protected onRowClick(event: MouseEvent, row: FxTreeTableRow): void {
    if (this.selectionMode() !== 'single' || ignoresRowClick(event)) return;
    row.select();
  }

  protected onRowKey(event: KeyboardEvent, row: FxTreeTableRow): void {
    if (ignoresRowKey(event)) return;
    if (event.key === 'Enter' || event.key === ' ') {
      if (this.selectionMode()) event.preventDefault();
      row.select();
      return;
    }
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const action = treeKeyAction(event.key, this.flat(), row.key, rtl);
    if (!action) return;
    event.preventDefault();
    if (action.focus) this.focusRow(action.focus);
    for (const key of action.expand ?? []) this.toggle(this.flat().find((f) => f.key === key)!);
    if (action.collapse) this.toggle(this.flat().find((f) => f.key === action.collapse)!);
  }

  protected setActive(key: string): void {
    this.activeKey.set(key);
  }

  private focusRow(key: string): void {
    this.activeKey.set(key);
    const index = this.flat().findIndex((f) => f.key === key);
    this.body().nativeElement.querySelectorAll<HTMLElement>(':scope > tr')[index]?.focus();
  }
}
