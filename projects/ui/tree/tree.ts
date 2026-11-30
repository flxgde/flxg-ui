import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { FxTreeNode, injectFxConfig } from '@flxg/ui';
import { FxFlatNode, flattenTree, injectId } from '@flxg/ui/private';
import { FxInput } from '@flxg/ui/input';
import { FxSpinner } from '@flxg/ui/spinner';
import { FxTreeNodeItem } from './tree-node';
import { FxTreeNodeTemplate, treeTemplateFor } from './tree-node-template';
import { FxTreeKeyAction, treeKeyAction, createTypeahead } from './tree-keys';
import { selectionState, toggleSelection } from './tree-selection';
import { warnMissingTreeName } from './tree-dev';
import { TREE_FRAME } from './tree.styles';
import { FxTreeNodeEvent, FxTreeSelection, FxTreeSelectionMode } from './tree.types';

/**
 * Tree of `FxTreeNode`s (the same shape as PrimeNG's `TreeNode`). Expansion is the model
 * `expandedKeys` (`{ [nodeKey]: boolean }`), nodes are never mutated; `node.expanded` only gives the
 * initial state. Keyboard follows the WAI-ARIA tree view pattern. Needs an `aria-label` or
 * `aria-labelledby`.
 *
 * ```html
 * <fx-tree [value]="files" aria-label="Files" selectionMode="single" [(selection)]="file" />
 * <fx-tree [value]="files" aria-label="Files" selectionMode="checkbox" filter [(expandedKeys)]="open" />
 * ```
 *
 * CSS variables: `--fx-tree-indent` (indent per level, default `1.25rem`; a row's `padding-inline-start` is
 * `0.375rem + (level - 1) * indent`), `--fx-tree-radius`.
 */
@Component({
  selector: 'fx-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTreeNodeItem, FxInput, FxSpinner],
  host: {
    '(keydown)': 'handleKeydown($event)',
    '[class]': "'relative isolate block ' + (plain() ? '' : frame)",
  },
  templateUrl: './tree.html',
})
export class FxTree {
  protected readonly config = injectFxConfig();
  private readonly dir = inject(Directionality);
  protected readonly frame = TREE_FRAME;

  /** Root nodes. */
  readonly value = input<FxTreeNode[] | null | undefined>([]);
  /** Without a mode nodes cannot be selected. */
  readonly selectionMode = input<FxTreeSelectionMode>();
  /** The node (`single`) or the array of nodes (`multiple` / `checkbox`). */
  readonly selection = model<FxTreeSelection>();
  /** Expansion state by node key (`node.key`, else the index path such as `#0-2`). */
  readonly expandedKeys = model<Record<string, boolean>>({});
  /** Shows a search field (lenient: matches are shown with their ancestors and children). */
  readonly filter = input(false, { transform: booleanAttribute });
  readonly filterPlaceholder = input<string>();
  /** Drops the border, background and radius of the host (for example inside a popup). */
  readonly plain = input(false, { transform: booleanAttribute });
  /** Id of the `role="tree"` element, for `aria-controls` of a trigger. */
  readonly treeId = input(injectId('tree'));
  /** Shows a spinner over the tree and sets `aria-busy`. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** Text of an empty tree, default `labels.noOptions`. */
  readonly emptyMessage = input<string>();
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  /** Emitted when the user expands a node (also lazy nodes: load the children now). */
  readonly nodeExpand = output<FxTreeNodeEvent>();
  readonly nodeCollapse = output<FxTreeNodeEvent>();
  readonly nodeSelect = output<FxTreeNodeEvent>();
  readonly nodeUnselect = output<FxTreeNodeEvent>();

  protected readonly templates = contentChildren(FxTreeNodeTemplate);
  private readonly rows = viewChildren(FxTreeNodeItem);
  private readonly filterField = viewChild<ElementRef<HTMLInputElement>>('filterInput');

  protected readonly query = signal('');
  /** Expansion made while a filter is active; reset with every filter change, never persisted. */
  private readonly filterExpanded = signal<Record<string, boolean>>({});
  protected readonly activeKey = signal<string | null>(null);
  private readonly typeahead = createTypeahead();

  protected readonly filtering = computed(() => this.query().trim() !== '');
  protected readonly flat = computed(() =>
    flattenTree(this.value(), this.filtering() ? this.filterExpanded() : this.expandedKeys(), {
      filter: this.query(),
      locale: this.config.locale,
    }),
  );
  private readonly state = computed(() =>
    selectionState(this.selectionMode(), this.value() ?? [], this.selection()),
  );
  protected readonly checked = computed(() => this.state().checked);
  /** The one row in the tab order: last focused, else the first selected, else the first. */
  protected readonly tabKey = computed(() => {
    const rows = this.flat();
    const own = this.activeKey();
    if (own && rows.some((r) => r.key === own)) return own;
    return (rows.find((r) => this.isSelected(r.key)) ?? rows[0])?.key ?? null;
  });

  constructor() {
    afterNextRender(() => warnMissingTreeName(this.ariaLabel(), this.ariaLabelledby()));
  }

  protected templateFor(node: FxTreeNode) {
    return treeTemplateFor(this.templates(), node);
  }

  protected isSelected(key: string): boolean {
    const { checked, selected } = this.state();
    return checked ? checked.get(key) === 'checked' : selected.has(key);
  }

  protected setQuery(text: string): void {
    const was = this.filtering();
    this.query.set(text);
    // The filter-time expansion lives from the first character to clearing the field.
    if (was !== this.filtering()) this.filterExpanded.set({});
  }

  protected choose(row: FxFlatNode): void {
    const mode = this.selectionMode();
    if (!mode || row.node.selectable === false) return;
    const was = this.isSelected(row.key);
    this.selection.set(toggleSelection(mode, this.value() ?? [], row.node, this.selection(), was));
    (was ? this.nodeUnselect : this.nodeSelect).emit({ node: row.node });
  }

  /** A chevron click moves the focus to its row. */
  protected toggleRow(row: FxFlatNode): void {
    this.setExpanded([row], !row.expanded);
    this.focusKey(row.key);
  }

  /** Focuses the first selected node, else the first node (call it once the tree is rendered). */
  focus(): void {
    const key = (this.flat().find((r) => this.isSelected(r.key)) ?? this.flat()[0])?.key;
    if (key) this.focusKey(key);
  }

  /** Focuses the search field (`filter`); ArrowDown there moves into the tree. */
  focusFilter(): void {
    this.filterField()?.nativeElement.focus();
  }

  private focusKey(key: string): void {
    this.activeKey.set(key);
    const row = this.rows().find((r) => r.flat().key === key);
    row?.focus();
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target instanceof HTMLInputElement)
      return;
    const rows = this.flat();
    const action = treeKeyAction(event.key, rows, this.tabKey(), this.dir.value === 'rtl');
    if (action) {
      event.preventDefault();
      this.run(action, rows);
    } else if (event.key.length === 1) {
      const target = this.typeahead(event.key, rows, this.tabKey());
      if (target) this.focusKey(target);
    }
  }

  private run(action: FxTreeKeyAction, rows: FxFlatNode[]): void {
    const byKey = (keys: string[]) => rows.filter((r) => keys.includes(r.key));
    if (action.expand?.length) this.setExpanded(byKey(action.expand), true);
    if (action.collapse) this.setExpanded(byKey([action.collapse]), false);
    if (action.select) this.choose(byKey([action.select])[0]);
    if (action.focus) this.focusKey(action.focus);
  }

  /** Writes the persistent model, or the temporary filter map while a filter is active. */
  protected setExpanded(rows: FxFlatNode[], expanded: boolean): void {
    const changed = rows.filter((r) => r.expandable && r.expanded !== expanded);
    if (!changed.length) return;
    const patch = Object.fromEntries(changed.map((r) => [r.key, expanded]));
    if (this.filtering()) this.filterExpanded.update((k) => ({ ...k, ...patch }));
    else this.expandedKeys.update((k) => ({ ...k, ...patch }));
    for (const r of changed)
      (expanded ? this.nodeExpand : this.nodeCollapse).emit({ node: r.node });
  }
}
