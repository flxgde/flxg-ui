import { ApiRow } from '../../shared';

export const MENU_API: ApiRow[] = [
  {
    name: 'items',
    type: 'FxMenuItem[]',
    description: 'label, icon, command, disabled, separator, danger.',
  },
  {
    name: '[fxMenuTrigger]',
    type: 'FxMenu',
    description: 'On the trigger (click, Enter, Arrow Down).',
  },
  {
    name: 'menuPosition',
    type: 'FxPlacement',
    default: "'bottom-start'",
    description: 'Position relative to the trigger.',
  },
  { name: '--fx-menu-min-width', type: 'CSS', default: '11rem', description: 'Minimum width.' },
];
