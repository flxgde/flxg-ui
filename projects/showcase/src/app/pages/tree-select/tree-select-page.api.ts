import { ApiRow } from '../../shared';

export const TREE_SELECT_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'FxTreeNode | FxTreeNode[] | null',
    description:
      'The node (`single`) or the nodes (`multiple` / `checkbox`), compared by `key` (keyless nodes by identity, so a re-fetched tree needs keys to keep its selection); also the `ngModel` / form value.',
  },
  {
    kind: 'input',
    name: '[options]',
    type: 'FxTreeNode[]',
    description: "Root nodes, same shape as PrimeNG's `TreeNode`.",
  },
  {
    kind: 'input',
    name: '[selectionMode]',
    type: "'single' | 'multiple' | 'checkbox'",
    description: 'Default `single` (closes on select); the other modes keep the popup open.',
  },
  {
    kind: 'input',
    name: '[display]',
    type: "'comma' | 'chip'",
    description:
      'Selected labels as a comma list (default) or as removable chips. In `checkbox` mode only the top-most checked nodes are shown (a checked parent stands for its subtree); the value still holds all of them.',
  },
  {
    kind: 'input',
    name: '[placeholder]',
    type: 'string',
    description: 'Text while nothing is selected.',
  },
  {
    kind: 'input',
    name: '[showClear]',
    type: 'boolean',
    description: 'Clear button that empties the value.',
  },
  {
    kind: 'input',
    name: '[filter]',
    type: 'boolean',
    description: 'Search field above the tree (lenient: matches with ancestors and children).',
  },
  {
    kind: 'input',
    name: '[filterPlaceholder]',
    type: 'string',
    description: 'Placeholder of the search field.',
  },
  {
    kind: 'input',
    name: '[(expandedKeys)]',
    type: 'Record<string, boolean>',
    description: 'Expansion by node key; `node.expanded` only gives the initial state.',
  },
  {
    kind: 'input',
    name: '[loading]',
    type: 'boolean',
    description: 'Spinner in the trigger and over the tree.',
  },
  { kind: 'input', name: '[emptyMessage]', type: 'string', description: 'Text of an empty tree.' },
  { kind: 'input', name: '[size]', type: "'sm' | 'md' | 'lg'", description: 'Control size.' },
  { kind: 'input', name: '[fluid]', type: 'boolean', description: 'Full width.' },
  {
    kind: 'input',
    name: '[aria-label]',
    type: 'string',
    description: 'Accessible name of the trigger, also used as the name of the tree.',
  },
  {
    kind: 'input',
    name: '[inputId]',
    type: 'string',
    description:
      'Id of the trigger element (a `div`, so use `aria-labelledby` for labels, not `<label for>`).',
  },
  {
    kind: 'output',
    name: '(nodeExpand)',
    type: 'FxTreeNodeEvent',
    description: 'A user expanded a node; for `leaf: false` nodes load the children now.',
  },
  {
    kind: 'output',
    name: '(nodeCollapse)',
    type: 'FxTreeNodeEvent',
    description: 'A user collapsed a node.',
  },
  {
    kind: 'output',
    name: '(nodeSelect)',
    type: 'FxTreeNodeEvent',
    description: 'A node became selected.',
  },
  {
    kind: 'output',
    name: '(nodeUnselect)',
    type: 'FxTreeNodeEvent',
    description:
      'A node was unselected, unchecked or removed with its chip. In `checkbox` mode unchecking a parent also unchecks its subtree; only the parent is in the event.',
  },
  {
    kind: 'template',
    name: 'fxTreeNode',
    type: 'Slot',
    description: '`<ng-template fxTreeNode type="…" let-node>` replaces node labels in the popup.',
  },
  {
    kind: 'css',
    name: '--fx-option-list-max-height',
    type: 'CSS variable',
    description: 'Maximum height of the popup, default `18rem`.',
  },
  {
    kind: 'css',
    name: '--fx-input-radius',
    type: 'CSS variable',
    description: 'Corner radius of the trigger.',
  },
];
