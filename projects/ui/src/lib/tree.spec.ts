import { describe, expect, it } from 'vitest';
import { flattenTree, FxTreeNode, nodeKey } from './tree';
import { checkState, toggleChecked } from './tree-check';

const tree = (): FxTreeNode[] => [
  {
    key: 'docs',
    label: 'Documents',
    expanded: true,
    children: [
      { key: 'a', label: 'Alpha' },
      { key: 'b', label: 'Beta', children: [{ key: 'b1', label: 'Gamma' }] },
    ],
  },
  { label: 'Music', leaf: false },
];

describe('flattenTree', () => {
  it('expandedKeys wins over node.expanded; levels, posinset and setsize are set', () => {
    const open = flattenTree(tree(), {});
    expect(open.map((n) => n.key)).toEqual(['docs', 'a', 'b', '1']);
    expect(open[1]).toMatchObject({ level: 2, parentKey: 'docs', posInSet: 1, setSize: 2 });
    expect(open[3]).toMatchObject({ level: 1, expandable: true, expanded: false });

    const closed = flattenTree(tree(), { docs: false, b: true });
    expect(closed.map((n) => n.key)).toEqual(['docs', '1']);
    const deep = flattenTree(tree(), { b: true });
    expect(deep.map((n) => n.key)).toEqual(['docs', 'a', 'b', 'b1', '1']);
  });

  it('filter keeps ancestors of a match (expanded) and the children of a match', () => {
    const ancestors = flattenTree(tree(), { docs: false }, 'gamma');
    expect(ancestors.map((n) => n.key)).toEqual(['docs', 'b', 'b1']);
    expect(ancestors[0].expanded).toBe(true);
    expect(ancestors[0].setSize).toBe(1);
    const children = flattenTree(tree(), { b: true }, 'beta');
    expect(children.map((n) => n.key)).toEqual(['docs', 'b', 'b1']);
  });

  it('falls back to the index path when a node has no key', () => {
    expect(nodeKey({ label: 'x' }, '0-2-1')).toBe('0-2-1');
    expect(nodeKey({ key: 'k' }, '0')).toBe('k');
  });
});

describe('toggleChecked', () => {
  it('checks descendants and derives parent checked / partial', () => {
    const nodes = tree();
    const [docs] = nodes;
    const [alpha, beta] = docs.children!;
    const partial = toggleChecked(nodes, alpha, []);
    expect(partial).toEqual([alpha]);
    expect(checkState(docs, new Set(['a']))).toBe('partial');

    const full = toggleChecked(nodes, beta, partial);
    expect(full).toEqual([docs, alpha, beta, beta.children![0]]);
    expect(checkState(docs, new Set(full.map((n) => n.key!)))).toBe('checked');

    const cleared = toggleChecked(nodes, docs, full);
    expect(cleared).toEqual([]);
    expect(checkState(docs, new Set())).toBe('unchecked');
  });

  it('unchecking a child removes its ancestors; keyless nodes work via path', () => {
    const nodes = tree();
    const all = toggleChecked(nodes, nodes[0], []);
    const [alpha] = nodes[0].children!;
    expect(toggleChecked(nodes, alpha, all).map((n) => n.key)).toEqual(['b', 'b1']);

    const keyless: FxTreeNode[] = [{ label: 'p', children: [{ label: 'c' }] }];
    const checked = toggleChecked(keyless, keyless[0].children![0], []);
    expect(checked).toEqual([keyless[0], keyless[0].children![0]]);
    expect(checkState(keyless[0], new Set(['0-0']), '0')).toBe('checked');
  });
});
