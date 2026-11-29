import { ApiRow, OPTION_API } from '../../shared';

export const SELECT_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'unknown',
    description: 'The selected option value, `null` when nothing is selected.',
  },
  {
    kind: 'input',
    name: 'placeholder',
    type: 'string',
    description: 'Shown while nothing is selected.',
  },
  ...OPTION_API,
  {
    kind: 'input',
    name: 'showClear',
    type: 'boolean',
    default: 'false',
    description: 'Clear button that sets the value to `null`.',
  },
  {
    kind: 'input',
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Spinner instead of the chevron.',
  },
  {
    kind: 'input',
    name: 'checkmark',
    type: 'boolean',
    default: 'false',
    description: 'Check icon on the selected option.',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config',
    description: 'Same heights as fxInput.',
  },
  { kind: 'input', name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    kind: 'input',
    name: 'inputId',
    type: 'string',
    default: 'generated',
    description: 'Id of the trigger, for `<label for>`.',
  },
  {
    kind: 'input',
    name: 'aria-labelledby',
    type: 'string',
    default: '–',
    description: 'Id of the element that names the trigger.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxSelected]',
    type: 'template',
    description: 'Trigger content for the selected option, context: `$implicit` = option.',
  },
  {
    kind: 'css',
    name: '--fx-option-list-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the popup list scrolls.',
  },
];
