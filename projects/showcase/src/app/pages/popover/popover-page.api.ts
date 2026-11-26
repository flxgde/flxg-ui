import { ApiRow } from '../../shared';

export const POPOVER_API: ApiRow[] = [
  {
    name: '[fxPopoverTrigger]',
    type: 'FxPopover',
    description: 'On the trigger; sets aria-expanded / aria-controls.',
  },
  {
    name: 'position',
    type: 'FxPlacement',
    default: "'bottom-start'",
    description: 'Preferred position.',
  },
  {
    name: 'aria-label',
    type: 'string',
    description: 'Accessible name of the panel (role="dialog").',
  },
  { name: 'open(el) / close() / toggle(el)', type: 'method', description: 'Programmatic control.' },
  { name: 'isOpen', type: 'Signal<boolean>', description: 'State.' },
  { name: '(closed)', type: 'output', description: 'Emits after closing.' },
  { name: '--fx-popover-padding / --fx-overlay-radius', type: 'CSS', description: 'Appearance.' },
];
