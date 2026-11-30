import { FxCheckState, FxFlatNode, FxTreeNode, getPath } from '@flxgde/ui';
import { toggleChecked } from '@flxgde/ui/private';
import { FxTreeTableRow } from './tree-table-row';
import { sameNode, selectionList } from './tree-table-selection';

export type FxTreeTableSelectionMode = 'single' | 'checkbox' | undefined;
export type FxTreeTableSelection = FxTreeNode | FxTreeNode[] | null;

/** Everything `buildRow` needs from the table. */
export interface FxTreeTableRowOptions {
  mode: FxTreeTableSelectionMode;
  states: ReadonlyMap<string, FxCheckState>;
  selection: FxTreeTableSelection;
  /** Field of the first column, used as the row name for the checkbox label. */
  nameField: string | undefined;
  toggle: (flat: FxFlatNode) => void;
  select: (row: FxTreeTableRow) => void;
}

/** Name of a row for screen readers: `node.label`, else the first column's value. */
function rowName(node: FxTreeNode, field: string | undefined): string {
  const name = node.label ?? (field ? getPath(node.data, field) : undefined);
  return name == null ? '' : String(name);
}

export function buildRow(flat: FxFlatNode, o: FxTreeTableRowOptions): FxTreeTableRow {
  const { node, key } = flat;
  const checkState = o.states.get(key) ?? 'unchecked';
  const selected =
    o.mode === 'checkbox'
      ? checkState === 'checked'
      : o.mode === 'single' && selectionList(o.selection).some((s) => sameNode(s, node));
  const row: FxTreeTableRow = {
    node,
    key,
    name: rowName(node, o.nameField),
    level: flat.level,
    posInSet: flat.posInSet,
    setSize: flat.setSize,
    expandable: flat.expandable,
    expanded: flat.expanded,
    selected,
    checkbox: o.mode === 'checkbox',
    checkState,
    selectable: node.selectable !== false,
    toggle: () => o.toggle(flat),
    select: () => o.select(row),
  };
  return row;
}

/** Selection after toggling `row` (single: select / unselect, checkbox: check with propagation). */
export function nextSelection(
  mode: FxTreeTableSelectionMode,
  value: readonly FxTreeNode[],
  row: FxTreeTableRow,
  selection: FxTreeTableSelection,
): FxTreeTableSelection {
  if (mode === 'checkbox') return toggleChecked(value, row.node, selectionList(selection));
  return row.selected ? null : row.node;
}
