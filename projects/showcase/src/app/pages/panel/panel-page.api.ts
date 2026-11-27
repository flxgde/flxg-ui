import { ApiRow } from '../../shared';

export const PANEL_API: ApiRow[] = [
  { kind: 'input', name: 'header', type: 'string', description: 'Title.' },
  {
    kind: 'input',
    name: 'toggleable',
    type: 'boolean',
    default: 'false',
    description: 'Collapsible.',
  },
  {
    kind: 'input',
    name: '[(collapsed)]',
    type: 'boolean',
    default: 'false',
    description: 'State.',
  },
  {
    kind: 'template',
    name: '[fxPanelHeader] / [fxPanelActions]',
    type: 'Slot',
    description: 'Custom title / buttons on the right.',
  },
  {
    kind: 'css',
    name: '--fx-panel-radius / -header-bg / -padding',
    type: 'CSS',
    description: 'Appearance.',
  },
];
