import { ApiRow } from '../../shared';

export const POPOVER_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[fxPopoverTrigger]',
    type: 'FxPopover',
    description: 'On the trigger; sets aria-expanded / aria-controls.',
  },
  {
    kind: 'input',
    name: 'position',
    type: 'FxPlacement',
    default: "'bottom-start'",
    description: 'Preferred position.',
  },
  {
    kind: 'input',
    name: 'aria-label',
    type: 'string',
    description: 'Accessible name of the panel (role="dialog").',
  },
  {
    kind: 'method',
    name: 'open(el) / close() / toggle(el)',
    type: 'method',
    description: 'Programmatic control.',
  },
  { kind: 'property', name: 'isOpen', type: 'Signal<boolean>', description: 'State.' },
  { kind: 'output', name: '(closed)', type: 'output', description: 'Emits after closing.' },
  {
    kind: 'css',
    name: '--fx-popover-padding / --fx-overlay-radius',
    type: 'CSS',
    description: 'Appearance.',
  },
];
