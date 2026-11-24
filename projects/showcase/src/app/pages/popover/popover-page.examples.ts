import { ApiRow, ScCode } from '../../shared';

export const POPOVER_CODE = {
  basic: {
    html: `<button fxButton [fxPopoverTrigger]="info">What is this?</button>
<fx-popover #info aria-label="Explanation">…</fx-popover>`,
  },
  form: {
    html: `<button fxButton [fxPopoverTrigger]="filter">Filter</button>
<fx-popover #filter aria-label="Filter">
  <fx-checkbox [(value)]="onlyActive">Only active</fx-checkbox>
  <button fxButton (click)="filter.close()">Apply</button>
</fx-popover>`,
  },
} satisfies Record<string, ScCode>;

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
