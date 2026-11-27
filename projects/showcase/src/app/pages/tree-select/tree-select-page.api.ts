import { ApiRow } from '../../shared';

export const TREE_SELECT_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'FxTreeNode | FxTreeNode[] | null',
    description:
      'The node (`single`) or the nodes (`multiple` / `checkbox`), compared by `key` (keyless nodes by identity, so a re-fetched tree needs keys to keep its selection); also the `ngModel` / form value.',
  },
  {
    name: '[options]',
    type: 'FxTreeNode[]',
    description: "Root nodes, same shape as PrimeNG's `TreeNode`.",
  },
  {
    name: '[selectionMode]',
    type: "'single' | 'multiple' | 'checkbox'",
    description: 'Default `single` (closes on select); the other modes keep the popup open.',
  },
  {
    name: '[display]',
    type: "'comma' | 'chip'",
    description: 'Selected labels as a comma list (default) or as removable chips.',
  },
  { name: '[placeholder]', type: 'string', description: 'Text while nothing is selected.' },
  { name: '[showClear]', type: 'boolean', description: 'Clear button that empties the value.' },
  {
    name: '[filter]',
    type: 'boolean',
    description: 'Search field above the tree (lenient: matches with ancestors and children).',
  },
  { name: '[filterPlaceholder]', type: 'string', description: 'Placeholder of the search field.' },
  {
    name: '[(expandedKeys)]',
    type: 'Record<string, boolean>',
    description: 'Expansion by node key; `node.expanded` only gives the initial state.',
  },
  { name: '[loading]', type: 'boolean', description: 'Spinner in the trigger and over the tree.' },
  { name: '[emptyMessage]', type: 'string', description: 'Text of an empty tree.' },
  { name: '[size]', type: "'sm' | 'md' | 'lg'", description: 'Control size.' },
  { name: '[fluid]', type: 'boolean', description: 'Full width.' },
  {
    name: '[aria-label]',
    type: 'string',
    description: 'Accessible name of the trigger, also used as the name of the tree.',
  },
  {
    name: '[inputId]',
    type: 'string',
    description:
      'Id of the trigger element (a `div`, so use `aria-labelledby` for labels, not `<label for>`).',
  },
  {
    name: '(nodeExpand)',
    type: 'FxTreeNodeEvent',
    description: 'A user expanded a node; for `leaf: false` nodes load the children now.',
  },
  { name: '(nodeCollapse)', type: 'FxTreeNodeEvent', description: 'A user collapsed a node.' },
  { name: '(nodeSelect)', type: 'FxTreeNodeEvent', description: 'A node became selected.' },
  { name: '(nodeUnselect)', type: 'FxTreeNodeEvent', description: 'A node was unselected.' },
  {
    name: 'fxTreeNode',
    type: 'Slot',
    description: '`<ng-template fxTreeNode type="…" let-node>` replaces node labels in the popup.',
  },
  {
    name: '--fx-option-list-max-height',
    type: 'CSS variable',
    description: 'Maximum height of the popup, default `18rem`.',
  },
  { name: '--fx-input-radius', type: 'CSS variable', description: 'Corner radius of the trigger.' },
];
