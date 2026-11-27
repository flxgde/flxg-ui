import { ApiRow } from '../../shared';

export const TABS_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'string | number | undefined',
    description:
      'Value of the active tab, two-way. Required: without a matching value no panel is shown.',
  },
  {
    kind: 'input',
    name: 'selectOnFocus',
    type: 'boolean',
    default: 'false',
    description:
      'Arrow keys select the focused tab. By default Enter / Space select (manual activation).',
  },
  {
    kind: 'input',
    name: 'scrollable',
    type: 'boolean',
    description:
      'No effect, kept for migration: the tab bar always scrolls horizontally when it overflows.',
  },
  {
    kind: 'input',
    name: 'fx-tab [value]',
    type: 'string | number',
    description: 'Required. Links the tab to the panel with the same value.',
  },
  {
    kind: 'input',
    name: 'fx-tab [disabled]',
    type: 'boolean',
    default: 'false',
    description: 'Cannot be selected and is skipped by the arrow keys.',
  },
  {
    kind: 'input',
    name: 'fx-tabpanel [value]',
    type: 'string | number',
    description: 'Required. The panel is hidden (not destroyed) while its tab is not active.',
  },
  {
    kind: 'template',
    name: '<ng-template fxTabContent>',
    type: 'Slot',
    description:
      'Inside a panel: content is created when the panel is first active and kept afterwards.',
  },
  {
    kind: 'css',
    name: '--fx-tabs-gap',
    type: 'CSS',
    default: '0',
    description: 'Gap between the tabs.',
  },
  {
    kind: 'css',
    name: '--fx-tab-padding',
    type: 'CSS',
    default: '1rem',
    description: 'Horizontal padding of a tab.',
  },
];
