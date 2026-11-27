import { FxTreeNode, childPath, nodeKey, toggleChecked } from '@flxg/ui';
import { FxTreeSelection, FxTreeSelectionMode } from './tree.types';

/** The selection as an array (`single` holds one node, none holds an empty array). */
export function selectionList(selection: FxTreeSelection): FxTreeNode[] {
  if (!selection) return [];
  return Array.isArray(selection) ? selection : [selection];
}

/** Same node by identity or by `key`, so a re-fetched tree keeps its selection. */
export function sameNode(a: FxTreeNode, b: FxTreeNode): boolean {
  return a === b || (a.key !== undefined && a.key === b.key);
}

/** Keys (`nodeKey`) of the nodes of the tree that are part of `selected`. */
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

/** New selection after a click / Enter on `node`; `selected` tells whether it was selected before. */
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
