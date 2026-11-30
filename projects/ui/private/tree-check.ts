import { FxTreeNode } from '@flxg/ui';
import { childPath, nodeKey } from './tree';

export type FxCheckState = 'checked' | 'partial' | 'unchecked';

interface Entry {
  node: FxTreeNode;
  key: string;
  parent: Entry | null;
  children: Entry[];
}

function collect(
  nodes: readonly FxTreeNode[],
  parentPath: string,
  parent: Entry | null,
  out: Entry[],
): Entry[] {
  return nodes.map((node, i) => {
    const path = childPath(parentPath, i);
    const entry: Entry = { node, key: nodeKey(node, path), parent, children: [] };
    out.push(entry);
    entry.children = collect(node.children ?? [], path, entry, out);
    return entry;
  });
}

function isStored(entry: Entry, selection: readonly FxTreeNode[]): boolean {
  return selection.some(
    (s) => s === entry.node || (s.key !== undefined && s.key === entry.node.key),
  );
}

/** Marks `entry` and its descendants as checked. */
function checkAll(entry: Entry, states: Map<string, FxCheckState>): void {
  states.set(entry.key, 'checked');
  entry.children.forEach((c) => checkAll(c, states));
}

function derive(entry: Entry, selection: readonly FxTreeNode[], states: Map<string, FxCheckState>) {
  if (isStored(entry, selection)) return checkAll(entry, states);
  entry.children.forEach((c) => derive(c, selection, states));
  const kids = entry.children.map((c) => states.get(c.key));
  const all = kids.length > 0 && kids.every((k) => k === 'checked');
  const some = kids.some((k) => k !== 'unchecked');
  states.set(entry.key, all ? 'checked' : some ? 'partial' : 'unchecked');
}

/**
 * Check state of every node, keyed by `nodeKey`. Derived, never stored: a node in `selection`
 * (matched by identity or key) is checked together with all its descendants, also lazy children
 * loaded later; otherwise a parent is checked when all children are, `partial` when some are.
 * `selectable: false` is not considered here, such a node derives its state like any other.
 */
export function checkStates(
  nodes: readonly FxTreeNode[],
  selection: readonly FxTreeNode[],
): Map<string, FxCheckState> {
  const all: Entry[] = [];
  const states = new Map<string, FxCheckState>();
  collect(nodes, '', null, all).forEach((root) => derive(root, selection, states));
  return states;
}

function within(entry: Entry, root: Entry): boolean {
  for (let p: Entry | null = entry; p; p = p.parent) if (p === root) return true;
  return false;
}

/**
 * New, normalized selection after toggling `node` (found by identity, else by key): checking a
 * node checks all descendants, unchecking clears them (also an inherited check of an ancestor);
 * ancestors are selected when all their children are. Entries that are not in `nodes` (lazy nodes
 * that are not loaded yet) are kept; toggling such a node drops its entry. The component must not call this for `selectable: false`.
 */
export function toggleChecked(
  nodes: readonly FxTreeNode[],
  node: FxTreeNode,
  selection: readonly FxTreeNode[],
): FxTreeNode[] {
  const all: Entry[] = [];
  collect(nodes, '', null, all);
  const target =
    all.find((e) => e.node === node) ?? all.find((e) => node.key && e.key === node.key);
  if (!target)
    return selection.filter((s) => !(s === node || (node.key !== undefined && s.key === node.key)));

  const states = checkStates(nodes, selection);
  const keys = new Set(all.filter((e) => states.get(e.key) === 'checked').map((e) => e.key));
  const check = states.get(target.key) !== 'checked';
  for (const e of all.filter((e) => within(e, target))) {
    if (check) keys.add(e.key);
    else keys.delete(e.key);
  }
  for (let p = target.parent; p; p = p.parent) {
    if (p.children.every((c) => keys.has(c.key))) keys.add(p.key);
    else keys.delete(p.key);
  }
  const unmatched = selection.filter((s) => !all.some((e) => isStored(e, [s])));
  return [...all.filter((e) => keys.has(e.key)).map((e) => e.node), ...unmatched];
}

/**
 * The top-most checked nodes: a checked node whose parent is not checked, so a fully checked parent
 * stands for its subtree. Selection entries that are not in `nodes` (lazy, not loaded) are kept.
 */
export function topCheckedNodes(
  nodes: readonly FxTreeNode[],
  selection: readonly FxTreeNode[],
): FxTreeNode[] {
  const all: Entry[] = [];
  collect(nodes, '', null, all);
  const states = checkStates(nodes, selection);
  const isChecked = (e: Entry | null) => !!e && states.get(e.key) === 'checked';
  const top = all.filter((e) => isChecked(e) && !isChecked(e.parent)).map((e) => e.node);
  const unmatched = selection.filter((s) => !all.some((e) => isStored(e, [s])));
  return [...top, ...unmatched];
}
