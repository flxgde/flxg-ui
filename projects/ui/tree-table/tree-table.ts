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
import {
  FxCheckState,
  FxFlatNode,
  FxTreeNode,
  checkStates,
  flattenTree,
  injectFxConfig,
  toggleChecked,
} from '@flxg/ui';
import { FxSpinner } from '@flxg/ui/spinner';
import { FxTreeTableColumn } from './tree-table-column';
import { FxTreeTableHeader } from './tree-table-header';
import { treeTableKeyAction } from './tree-table-keys';
import { FxTreeTableNodeEvent, FxTreeTableRow } from './tree-table-row';
import { FxTreeTableRowTemplate } from './tree-table-row-template';
import { ignoresRowClick, readField, sameNode, selectionList } from './tree-table-selection';
import { FxTreeTableToggler } from './tree-table-toggler';
import {
  TREE_TABLE_ROW,
  TREE_TABLE_ROW_CLICKABLE,
  TREE_TABLE_ROW_SELECTED,
  TREE_TABLE_STYLES,
} from './tree-table.styles';

const NO_STATES = new Map<string, FxCheckState>();

/**
 * A tree in table form (PrimeNG: `p-treeTable`): a native `<table role="treegrid">` whose rows are the visible
 * nodes. Columns come from `columns` (the first holds the toggler) or from `fxTreeTableRow` /
 * `fxTreeTableHeader` templates. Expansion is the `[(expandedKeys)]` model, nodes are never mutated.
 *
 * Keyboard (row focus, one tab stop): Up / Down / Home / End move between rows, Right expands (then moves to the
 * first child), Left collapses (then moves to the parent), Enter / Space selects. No sorting, paging, filtering,
 * lazy loading or scrolling.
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
  protected readonly readField = readField;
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
  readonly selection = model<FxTreeNode | FxTreeNode[] | null>(null);
  /** Dims the rows (`aria-busy`); without rows a spinner is shown. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Text without rows; defaults to `labels.noRecords`. */
  readonly emptyMessage = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });
  readonly nodeExpand = output<FxTreeTableNodeEvent>();
  readonly nodeCollapse = output<FxTreeTableNodeEvent>();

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
    const { node, key } = flat;
    const mode = this.selectionMode();
    const checkState = this.states().get(key) ?? 'unchecked';
    const selected =
      mode === 'checkbox'
        ? checkState === 'checked'
        : mode === 'single' && selectionList(this.selection()).some((s) => sameNode(s, node));
    const row: FxTreeTableRow = {
      node,
      key,
      level: flat.level,
      posInSet: flat.posInSet,
      setSize: flat.setSize,
      expandable: flat.expandable,
      expanded: flat.expanded,
      selected,
      checkbox: mode === 'checkbox',
      checkState,
      selectable: node.selectable !== false,
      toggle: () => this.toggle(flat),
      select: () => this.select(row),
    };
    return row;
  }

  private toggle(flat: FxFlatNode): void {
    if (!flat.expandable) return;
    this.expandedKeys.update((keys) => ({ ...keys, [flat.key]: !flat.expanded }));
    (flat.expanded ? this.nodeCollapse : this.nodeExpand).emit({ node: flat.node });
  }

  private select(row: FxTreeTableRow): void {
    if (!row.selectable) return;
    const mode = this.selectionMode();
    if (mode === 'single') this.selection.set(row.selected ? null : row.node);
    else if (mode === 'checkbox') {
      this.selection.set(
        toggleChecked(this.value() ?? [], row.node, selectionList(this.selection())),
      );
    }
  }

  protected rowClass(row: FxTreeTableRow): string {
    if (row.selected) return TREE_TABLE_ROW_SELECTED;
    return this.selectionMode() === 'single' ? TREE_TABLE_ROW_CLICKABLE : TREE_TABLE_ROW;
  }

  protected onRowClick(event: MouseEvent, row: FxTreeTableRow): void {
    if (this.selectionMode() !== 'single' || ignoresRowClick(event)) return;
    row.select();
  }

  protected onRowKey(event: KeyboardEvent, row: FxTreeTableRow): void {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      if (this.selectionMode()) event.preventDefault();
      if (this.selectionMode()) row.select();
      return;
    }
    const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl';
    const action = treeTableKeyAction(this.flat(), row.key, event.key, rtl);
    if (!action) return;
    event.preventDefault();
    if ('focus' in action) this.focusRow(action.focus);
    else {
      const key = 'expand' in action ? action.expand : action.collapse;
      this.toggle(this.flat().find((f) => f.key === key)!);
    }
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
