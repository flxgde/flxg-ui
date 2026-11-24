import { ApiRow, ScCode } from '../../shared';

export const SELECT_BUTTON_CODE = {
  single: {
    html: `<fx-select-button [options]="ranges" [(value)]="range" aria-label="Range" />`,
    ts: `protected readonly ranges = ['Day', 'Week', 'Month'];
protected readonly range = signal<string | null>('Week');`,
  },
  objects: {
    html: `<fx-select-button
  [options]="views"
  optionLabel="name"
  optionValue="id"
  optionDisabled="off"
  [allowEmpty]="false"
  [(value)]="view"
/>`,
  },
  multiple: {
    html: `<fx-select-button [options]="weekdays" multiple size="sm" [(value)]="days" />

<fx-select-button [options]="ranges">
  <ng-template fxOption let-label let-selected="selected">
    {{ selected ? '✓ ' : '' }}{{ label }}
  </ng-template>
</fx-select-button>`,
  },
} satisfies Record<string, ScCode>;

export const SELECT_BUTTON_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown',
    description: 'Single: the option value or `null`. Multiple: an array.',
  },
  {
    name: 'options',
    type: 'unknown[]',
    default: '[]',
    description: 'Strings, numbers or objects.',
  },
  {
    name: 'optionLabel / optionValue / optionDisabled',
    type: 'string | function',
    description: 'Same as Select (key with dot paths, or function).',
  },
  { name: 'dataKey', type: 'string', description: 'Identifying property; default: deep equality.' },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Array value.' },
  {
    name: 'allowEmpty',
    type: 'boolean',
    default: 'true',
    description: 'Clicking the selected button (the last one with `multiple`) clears the value.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config',
    description: 'Same heights as fxInput.',
  },
  {
    name: 'fluid',
    type: 'boolean',
    default: 'false',
    description: 'Full width, equal button widths.',
  },
  {
    name: 'ng-template[fxOption]',
    type: 'template',
    description: 'Button content, context: `$implicit` = option, `selected`.',
  },
];
