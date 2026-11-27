import { ApiRow } from '../../shared';

export const TREE_API: ApiRow[] = [
  {
    name: '[value]',
    type: 'FxTreeNode[]',
    description:
      '`{ key?, label?, data?, icon?, children?, leaf?, expanded?, selectable?, type?, loading? }`; keys fall back to the index path.',
  },
  {
    name: '[selectionMode]',
    type: "'single' | 'multiple' | 'checkbox'",
    description: 'Without a mode nodes cannot be selected; `multiple` toggles on click.',
  },
  {
    name: '[(selection)]',
    type: 'FxTreeNode | FxTreeNode[] | null',
    description:
      'The node (`single`) or the nodes (`multiple` / `checkbox`), compared by `key` so re-fetched data keeps its selection.',
  },
  {
    name: '[(expandedKeys)]',
    type: 'Record<string, boolean>',
    description: 'Expansion by node key; `node.expanded` only gives the initial state.',
  },
  {
    name: '[filter]',
    type: 'boolean',
    description:
      'Shows a search field (lenient: matches with ancestors and children). Expanding while filtering is not persisted.',
  },
  { name: '[filterPlaceholder]', type: 'string', description: 'Placeholder of the search field.' },
  {
    name: '[loading]',
    type: 'boolean',
    description: 'Shows a spinner over the tree and sets `aria-busy`.',
  },
  {
    name: '[emptyMessage]',
    type: 'string',
    description: 'Text of an empty tree, default is the `noOptions` label.',
  },
  {
    name: '[aria-label]',
    type: 'string',
    description: 'Accessible name; set this or `aria-labelledby` (dev-mode warning otherwise).',
  },
  {
    name: '[aria-labelledby]',
    type: 'string',
    description: 'Id of the element that names the tree.',
  },
  {
    name: '(nodeExpand)',
    type: 'FxTreeNodeEvent',
    description: 'A user expanded a node; for `leaf: false` nodes load the children now.',
  },
  { name: '(nodeCollapse)', type: 'FxTreeNodeEvent', description: 'A user collapsed a node.' },
  {
    name: '(nodeSelect)',
    type: 'FxTreeNodeEvent',
    description: 'A node became selected or checked.',
  },
  {
    name: '(nodeUnselect)',
    type: 'FxTreeNodeEvent',
    description: 'A node was unselected or unchecked.',
  },
  {
    name: 'fxTreeNode',
    type: 'Slot',
    description:
      '`<ng-template fxTreeNode [type]="…" let-node let-expanded="expanded">` replaces the label; `type` matches `node.type`.',
  },
  {
    name: '--fx-tree-indent',
    type: 'CSS variable',
    description: 'Indent per level, default `1.25rem`.',
  },
  { name: '--fx-tree-radius', type: 'CSS variable', description: 'Corner radius of the tree.' },
];
