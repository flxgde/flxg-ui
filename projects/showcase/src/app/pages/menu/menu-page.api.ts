import { ApiRow } from '../../shared';

export const MENU_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'items',
    type: 'FxMenuItem[]',
    description:
      '`FxMenuItem`: label, icon, command, disabled, visible, separator, danger, id, ariaLabel, `items` (group, or submenu with `tiered`), routerLink, queryParams, fragment, url, target.',
  },
  {
    kind: 'input',
    name: 'tiered',
    type: 'boolean',
    default: 'false',
    description:
      'Items with `items` open a submenu (`p-tieredMenu`) instead of rendering as a group heading. Without it only the root list renders groups; every `items` below is a submenu.',
  },
  {
    kind: 'property',
    name: 'command',
    type: '(event: FxMenuItemCommandEvent) => void',
    description:
      'Item callback; receives `{ originalEvent, item }` (zero-argument functions still work).',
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
