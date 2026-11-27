import { ApiRow } from '../../shared';

export const SELECT_BUTTON_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'unknown',
    description: 'Single: the option value or `null`. Multiple: an array.',
  },
  {
    kind: 'input',
    name: 'options',
    type: 'unknown[]',
    default: '[]',
    description: 'Strings, numbers or objects.',
  },
  {
    kind: 'input',
    name: 'optionLabel / optionValue / optionDisabled',
    type: 'string | function',
    description: 'Same as Select (key with dot paths, or function).',
  },
  {
    kind: 'input',
    name: 'dataKey',
    type: 'string',
    description: 'Identifying property; default: deep equality.',
  },
  {
    kind: 'input',
    name: 'multiple',
    type: 'boolean',
    default: 'false',
    description: 'Array value.',
  },
  {
    kind: 'input',
    name: 'allowEmpty',
    type: 'boolean',
    default: 'true',
    description: 'Clicking the selected button (the last one with `multiple`) clears the value.',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config',
    description: 'Same heights as fxInput.',
  },
  {
    kind: 'input',
    name: 'fluid',
    type: 'boolean',
    default: 'false',
    description: 'Full width, equal button widths.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxOption]',
    type: 'template',
    description: 'Button content, context: `$implicit` = option, `selected`.',
  },
];
