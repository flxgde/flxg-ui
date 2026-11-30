import { FxTreeNode } from '@flxg/ui';
import {
  FxCheckState,
  checkStates,
  childPath,
  nodeKey,
  toggleChecked,
  topCheckedNodes,
} from '@flxg/ui/private';
import { FxTreeSelection, FxTreeSelectionMode } from './tree.types';

/** The selection as an array (`single` holds one node, none holds an empty array). Building block for flxg tree components. */
export function selectionList(selection: FxTreeSelection): FxTreeNode[] {
  if (!selection) return [];
  return Array.isArray(selection) ? selection : [selection];
}

/** The nodes a trigger shows: in `checkbox` mode only the top-most checked ones (a checked parent stands for its subtree), else all. Building block for flxg tree components. */
export function displayedNodes(
  mode: FxTreeSelectionMode,
  nodes: readonly FxTreeNode[],
  selection: FxTreeSelection,
): FxTreeNode[] {
  const list = selectionList(selection);
  return mode === 'checkbox' ? topCheckedNodes(nodes, list) : list;
}

/** Same node by identity or by `key`, so a re-fetched tree keeps its selection. Building block for flxg tree components. */
export function sameNode(a: FxTreeNode, b: FxTreeNode): boolean {
  return a === b || (a.key !== undefined && a.key === b.key);
}

/** Keys (`nodeKey`) of the nodes of the tree that are part of `selected`. Building block for flxg tree components. */
export function selectedKeys(
  nodes: readonly FxTreeNode[],
  selected: readonly FxTreeNode[],
): Set<string> {
  const keys = new Set<string>();
  if (!selected.length) return keys;
  const visit = (list: readonly FxTreeNode[], parentPath: string): void => {
    list.forEach((node, i) => {
      const path = childPath(parentPath, i);
      if (selected.some((s) => sameNode(s, node))) keys.add(nodeKey(node, path));
      if (node.children) visit(node.children, path);
    });
  };
  visit(nodes, '');
  return keys;
}

/** New selection after a click / Enter on `node`; `selected` tells whether it was selected before. Building block for flxg tree components. */
export function toggleSelection(
  mode: FxTreeSelectionMode,
  nodes: readonly FxTreeNode[],
  node: FxTreeNode,
  current: FxTreeSelection,
  selected: boolean,
): FxTreeSelection {
  if (mode === 'single') return selected ? null : node;
  const list = selectionList(current);
  if (mode === 'checkbox') return toggleChecked(nodes, node, list);
  return selected ? list.filter((s) => !sameNode(s, node)) : [...list, node];
}

/**
 * Selection state of a tree: derived check states (`checkbox` mode only) and the selected keys
 * (`single` / `multiple`). Computed once per render, not per row.
 */
export function selectionState(
  mode: FxTreeSelectionMode | undefined,
  nodes: readonly FxTreeNode[],
  selection: FxTreeSelection,
): { checked: Map<string, FxCheckState> | null; selected: Set<string> } {
  const list = selectionList(selection);
  return mode === 'checkbox'
    ? { checked: checkStates(nodes, list), selected: new Set() }
    : { checked: null, selected: selectedKeys(nodes, list) };
}
