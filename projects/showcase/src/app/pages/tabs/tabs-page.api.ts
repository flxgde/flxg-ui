import { ApiRow } from '../../shared';

export const TABS_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'string | number | undefined',
    description:
      'Value of the active tab, two-way. Required: without a matching value no panel is shown.',
  },
  {
    name: 'selectOnFocus',
    type: 'boolean',
    default: 'false',
    description:
      'Arrow keys select the focused tab. By default Enter / Space select (manual activation).',
  },
  {
    name: 'scrollable',
    type: 'boolean',
    description:
      'No effect, kept for migration: the tab bar always scrolls horizontally when it overflows.',
  },
  {
    name: 'fx-tab [value]',
    type: 'string | number',
    description: 'Required. Links the tab to the panel with the same value.',
  },
  {
    name: 'fx-tab [disabled]',
    type: 'boolean',
    default: 'false',
    description: 'Cannot be selected and is skipped by the arrow keys.',
  },
  {
    name: 'fx-tabpanel [value]',
    type: 'string | number',
    description: 'Required. The panel is hidden (not destroyed) while its tab is not active.',
  },
  {
    name: '<ng-template fxTabContent>',
    type: 'Slot',
    description:
      'Inside a panel: content is created when the panel is first active and kept afterwards.',
  },
  {
    name: '--fx-tabs-gap',
    type: 'CSS',
    default: '0',
    description: 'Gap between the tabs.',
  },
  {
    name: '--fx-tab-padding',
    type: 'CSS',
    default: '1rem',
    description: 'Horizontal padding of a tab.',
  },
];
