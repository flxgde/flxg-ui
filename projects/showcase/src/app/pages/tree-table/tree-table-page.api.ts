import { ApiRow } from '../../shared';

export const TREE_TABLE_API: ApiRow[] = [
  { kind: 'input', name: '[value]', type: 'FxTreeNode[]', description: 'The root nodes.' },
  {
    kind: 'input',
    name: '[columns]',
    type: 'FxTreeTableColumn[]',
    description:
      '`{ field, header, width? }`; `field` is a dotted path into `node.data`, the first column gets the toggler. Ignored with an `fxTreeTableRow` template.',
  },
  {
    kind: 'input',
    name: '[(expandedKeys)]',
    type: 'Record<string, boolean>',
    default: '{}',
    description:
      'Expansion by node key; a key that is not set falls back to `node.expanded`. Nodes are never mutated.',
  },
  {
    kind: 'input',
    name: '[selectionMode]',
    type: "'single' | 'checkbox'",
    description:
      '`single` selects a row on click, `checkbox` shows a checkbox in the toggler with checked / partial parents.',
  },
  {
    kind: 'input',
    name: '[(selection)]',
    type: 'FxTreeNode | FxTreeNode[] | null',
    description: 'The selected node (`single`) or the checked nodes (`checkbox`), compared by key.',
  },
  {
    kind: 'input',
    name: '[loading]',
    type: 'boolean',
    default: 'false',
    description: 'Dims the rows and sets `aria-busy`; without rows a spinner is shown.',
  },
  {
    kind: 'input',
    name: '[emptyMessage]',
    type: 'string',
    description: 'Text without rows; defaults to `labels.noRecords`.',
  },
  {
    kind: 'input',
    name: '[aria-label] / [aria-labelledby]',
    type: 'string',
    description: 'Accessible name of the treegrid.',
  },
  {
    kind: 'output',
    name: '(nodeExpand)',
    type: 'FxTreeTableNodeEvent',
    description: 'A row was expanded (`{ node }`); load lazy children here.',
  },
  {
    kind: 'output',
    name: '(nodeCollapse)',
    type: 'FxTreeTableNodeEvent',
    description: 'A row was collapsed.',
  },
  {
    kind: 'output',
    name: '(nodeSelect)',
    type: 'FxTreeTableNodeEvent',
    description:
      'The user selected (`single`) or checked (`checkbox`) a node: the clicked row only, also in `checkbox` mode (descendants are not reported).',
  },
  {
    kind: 'output',
    name: '(nodeUnselect)',
    type: 'FxTreeTableNodeEvent',
    description: 'The user unselected or unchecked a node.',
  },
  {
    kind: 'template',
    name: 'fxTreeTableHeader',
    type: 'Slot',
    description: 'Custom header rendered inside `thead`: write the `<tr>`.',
  },
  {
    kind: 'template',
    name: 'fxTreeTableRow',
    type: 'Slot',
    description:
      'The cells of a row (`<td>`s); context `$implicit` = row (`node`, `level`, `expanded`, `toggle()`), `node`, `level`, `expanded`.',
  },
  {
    kind: 'css',
    name: '--fx-tree-table-indent',
    type: 'CSS variable',
    default: '1.25rem',
    description: 'Indent per level.',
  },
];
