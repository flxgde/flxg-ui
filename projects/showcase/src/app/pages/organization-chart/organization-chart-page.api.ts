import { ApiRow } from '../../shared';

export const ORGANIZATION_CHART_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[value]',
    type: 'FxTreeNode[]',
    description:
      'Root nodes, usually one; `{ key?, label?, data?, children?, expanded?, selectable?, type? }`.',
  },
  {
    kind: 'input',
    name: '[selectionMode]',
    type: "'single'",
    description: 'Without a mode nodes cannot be selected; only `single` exists.',
  },
  {
    kind: 'input',
    name: '[(selection)]',
    type: 'FxTreeNode | null',
    description: 'The selected node, compared by identity or `key`; a click on it again clears it.',
  },
  {
    kind: 'input',
    name: '[collapsible]',
    type: 'boolean',
    description:
      'Shows a collapse button on nodes with children; without it the chart is always open.',
  },
  {
    kind: 'input',
    name: '[(expandedKeys)]',
    type: 'Record<string, boolean>',
    description:
      'Expansion by node key; open unless `node.expanded === false` or the node has no children yet. Only applies with `collapsible`.',
  },
  {
    kind: 'input',
    name: '[aria-label]',
    type: 'string',
    description: 'Accessible name of the chart (the list).',
  },
  {
    kind: 'input',
    name: '[aria-labelledby]',
    type: 'string',
    description: 'Id of the element that names the chart.',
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
    description: 'The selected node was clicked again.',
  },
  {
    kind: 'output',
    name: '(nodeExpand)',
    type: 'FxTreeNodeEvent',
    description: 'A user expanded a node.',
  },
  {
    kind: 'output',
    name: '(nodeCollapse)',
    type: 'FxTreeNodeEvent',
    description: 'A user collapsed a node.',
  },
  {
    kind: 'template',
    name: 'fxTreeNode',
    type: 'Slot',
    description:
      '`<ng-template fxTreeNode [type]="…" let-node let-expanded="expanded" let-selected="selected">` replaces the card content; `type` matches `node.type`.',
  },
  {
    kind: 'css',
    name: '--fx-org-chart-line',
    type: 'CSS variable',
    description: 'Color of the connector lines, default `--fx-border-strong`.',
  },
  {
    kind: 'css',
    name: '--fx-org-chart-radius',
    type: 'CSS variable',
    description: 'Corner radius of the cards.',
  },
];
