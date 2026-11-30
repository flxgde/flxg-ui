import { describe, expect, it, vi } from 'vitest';
import { FxTreeNode } from '@flxgde/ui';
import { flattenTree, nodeKey } from './tree';
import { checkStates, toggleChecked } from './tree-check';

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

const keys = (flat: { key: string }[]) => flat.map((n) => n.key);

describe('flattenTree', () => {
  it('own expandedKeys entries win over node.expanded; levels, posinset and setsize are set', () => {
    const open = flattenTree(tree(), {});
    expect(keys(open)).toEqual(['docs', 'a', 'b', '#1']);
    expect(open[1]).toMatchObject({ level: 2, parentKey: 'docs', posInSet: 1, setSize: 2 });
    expect(open[3]).toMatchObject({ level: 1, expandable: true, expanded: false });

    expect(keys(flattenTree(tree(), { docs: false, b: true }))).toEqual(['docs', '#1']);
    expect(keys(flattenTree(tree(), { b: true }))).toEqual(['docs', 'a', 'b', 'b1', '#1']);
  });

  it('ignores inherited object properties as expansion state', () => {
    const nodes: FxTreeNode[] = [{ key: 'constructor', children: [{ key: 'x' }] }];
    expect(keys(flattenTree(nodes, {}))).toEqual(['constructor']);
  });

  it('filter auto-expands ancestors unless collapsed explicitly, and shows children of a collapsed match', () => {
    const ancestors = flattenTree(tree(), { docs: false }, { filter: 'gamma' });
    expect(keys(ancestors)).toEqual(['docs']);
    expect(ancestors[0].expanded).toBe(false);
    const auto = flattenTree(tree(), {}, { filter: 'gamma' });
    expect(auto[0].expanded).toBe(true);
    expect(keys(flattenTree(tree(), {}, { filter: 'beta' }))).toEqual(['docs', 'b', 'b1']);
  });

  it('prefixes path keys and warns about duplicate keys', () => {
    expect(nodeKey({ label: 'x' }, '0-2-1')).toBe('#0-2-1');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    flattenTree([{ key: 'd' }, { key: 'd' }], {});
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});

describe('checkbox selection', () => {
  it('checks descendants and derives parent checked / partial', () => {
    const nodes = tree();
    const [docs] = nodes;
    const [alpha, beta] = docs.children!;
    const partial = toggleChecked(nodes, alpha, []);
    expect(partial).toEqual([alpha]);
    expect(checkStates(nodes, partial).get('docs')).toBe('partial');

    const full = toggleChecked(nodes, beta, partial);
    expect(full).toEqual([docs, alpha, beta, beta.children![0]]);
    expect(toggleChecked(nodes, docs, full)).toEqual([]);
  });

  it('toggling a node that is not in the tree drops its stored entry', () => {
    const nodes = tree();
    const lazy: FxTreeNode = { key: 'not-loaded', label: 'Lazy' };
    const kept = nodes[0].children![0];
    expect(toggleChecked(nodes, { ...lazy }, [kept, lazy])).toEqual([kept]);
  });

  it('a stored parent counts as checked for descendants; toggling normalizes', () => {
    const nodes = tree();
    const [docs] = nodes;
    const [alpha, beta] = docs.children!;
    const states = checkStates(nodes, [docs]);
    expect(states.get('b1')).toBe('checked');
    expect(toggleChecked(nodes, alpha, [docs])).toEqual([beta, beta.children![0]]);
  });

  it('keeps selected nodes that are not in the tree (lazy) and works for keyless nodes', () => {
    const nodes = tree();
    const lazy: FxTreeNode = { key: 'later' };
    expect(toggleChecked(nodes, nodes[0].children![0], [lazy])).toEqual([
      nodes[0].children![0],
      lazy,
    ]);
    const keyless: FxTreeNode[] = [{ label: 'p', children: [{ label: 'c' }] }];
    const checked = toggleChecked(keyless, keyless[0].children![0], []);
    expect(checked).toEqual([keyless[0], keyless[0].children![0]]);
    expect(checkStates(keyless, checked).get('#0')).toBe('checked');
  });
});
