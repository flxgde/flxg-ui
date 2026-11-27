import { ApiRow } from '../../shared';

export const MENU_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'items',
    type: 'FxMenuItem[]',
    description: 'label, icon, command, disabled, separator, danger.',
  },
  {
    kind: 'input',
    name: '[fxMenuTrigger]',
    type: 'FxMenu',
    description: 'On the trigger (click, Enter, Arrow Down).',
  },
  {
    kind: 'input',
    name: 'menuPosition',
    type: 'FxPlacement',
    default: "'bottom-start'",
    description: 'Position relative to the trigger.',
  },
  {
    kind: 'css',
    name: '--fx-menu-min-width',
    type: 'CSS',
    default: '11rem',
    description: 'Minimum width.',
  },
];
