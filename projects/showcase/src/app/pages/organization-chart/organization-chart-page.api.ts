import { ApiRow } from '../../shared';

export const ORGANIZATION_CHART_API: ApiRow[] = [
  {
    name: '[value]',
    type: 'FxTreeNode[]',
    description:
      'Root nodes, usually one; `{ key?, label?, data?, children?, expanded?, selectable?, type? }`.',
  },
  {
    name: '[selectionMode]',
    type: "'single'",
    description: 'Without a mode nodes cannot be selected; only `single` exists.',
  },
  {
    name: '[(selection)]',
    type: 'FxTreeNode | null',
    description: 'The selected node, compared by identity or `key`; a click on it again clears it.',
  },
  {
    name: '[collapsible]',
    type: 'boolean',
    description:
      'Shows a collapse button on nodes with children; without it the chart is always open.',
  },
  {
    name: '[(expandedKeys)]',
    type: 'Record<string, boolean>',
    description:
      'Expansion by node key; open unless `node.expanded === false` or the node has no children yet. Only applies with `collapsible`.',
  },
  {
    name: '[aria-label]',
    type: 'string',
    description: 'Accessible name of the chart (the list).',
  },
  {
    name: '[aria-labelledby]',
    type: 'string',
    description: 'Id of the element that names the chart.',
  },
  { name: '(nodeSelect)', type: 'FxTreeNodeEvent', description: 'A node became selected.' },
  {
    name: '(nodeUnselect)',
    type: 'FxTreeNodeEvent',
    description: 'The selected node was clicked again.',
  },
  { name: '(nodeExpand)', type: 'FxTreeNodeEvent', description: 'A user expanded a node.' },
  { name: '(nodeCollapse)', type: 'FxTreeNodeEvent', description: 'A user collapsed a node.' },
  {
    name: 'fxTreeNode',
    type: 'Slot',
    description:
      '`<ng-template fxTreeNode [type]="…" let-node let-expanded="expanded" let-selected="selected">` replaces the card content; `type` matches `node.type`.',
  },
  {
    name: '--fx-org-chart-line',
    type: 'CSS variable',
    description: 'Color of the connector lines, default `--fx-border`.',
  },
  {
    name: '--fx-org-chart-radius',
    type: 'CSS variable',
    description: 'Corner radius of the cards.',
  },
];
