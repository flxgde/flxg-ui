import { childPath, FxTreeNode, nodeKey } from './tree';

export type FxCheckState = 'checked' | 'partial' | 'unchecked';

/**
 * Derived check state; never stored. A node with children is checked when all children are, partial
 * when some are. `path` is the node's index path ("0-2"), used for keys of nodes without `key`.
 */
export function checkState(
  node: FxTreeNode,
  selectionKeys: ReadonlySet<string>,
  path = '',
): FxCheckState {
  const children = node.children;
  if (!children?.length) return selectionKeys.has(nodeKey(node, path)) ? 'checked' : 'unchecked';
  let checked = 0;
  let partial = false;
  children.forEach((child, i) => {
    const state = checkState(child, selectionKeys, childPath(path, i));
    if (state === 'checked') checked++;
    else if (state === 'partial') partial = true;
  });
  if (checked === children.length) return 'checked';
  return checked > 0 || partial ? 'partial' : 'unchecked';
}

interface Entry {
  node: FxTreeNode;
  key: string;
  path: string;
  parent: Entry | null;
  children: Entry[];
}

function collect(
  nodes: readonly FxTreeNode[],
  parentPath: string,
  parent: Entry | null,
  out: Entry[],
): Entry[] {
  const level = nodes.map((node, i) => {
    const path = childPath(parentPath, i);
    const entry: Entry = { node, key: nodeKey(node, path), path, parent, children: [] };
    out.push(entry);
    entry.children = collect(node.children ?? [], path, entry, out);
    return entry;
  });
  return level;
}

function within(entry: Entry, root: Entry): boolean {
  for (let p: Entry | null = entry; p; p = p.parent) if (p === root) return true;
  return false;
}

/**
 * New selection after toggling `node` (found in `nodes` by identity, else by key). Checking a node
 * checks all descendants, unchecking clears them; ancestors are selected when all their children
 * are checked. Selected nodes match by key (or identity), so a re-fetched tree keeps its selection.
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
  if (!target) return [...selection];

  const keys = new Set(
    all
      .filter((e) =>
        selection.some((s) => s === e.node || (s.key !== undefined && s.key === e.key)),
      )
      .map((e) => e.key),
  );
  const check = checkState(target.node, keys, target.path) !== 'checked';
  for (const e of all.filter((e) => within(e, target))) {
    if (check) keys.add(e.key);
    else keys.delete(e.key);
  }
  for (let p = target.parent; p; p = p.parent) {
    if (p.children.every((c) => keys.has(c.key))) keys.add(p.key);
    else keys.delete(p.key);
  }
  return all.filter((e) => keys.has(e.key)).map((e) => e.node);
}
