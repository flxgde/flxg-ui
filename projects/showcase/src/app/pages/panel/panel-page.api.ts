import { ApiRow } from '../../shared';

export const PANEL_API: ApiRow[] = [
  { name: 'header', type: 'string', description: 'Title.' },
  { name: 'toggleable', type: 'boolean', default: 'false', description: 'Collapsible.' },
  { name: '[(collapsed)]', type: 'boolean', default: 'false', description: 'State.' },
  {
    name: '[fxPanelHeader] / [fxPanelActions]',
    type: 'Slot',
    description: 'Custom title / buttons on the right.',
  },
  { name: '--fx-panel-radius / -header-bg / -padding', type: 'CSS', description: 'Appearance.' },
];
