import { ApiRow, OPTION_API } from '../../shared';

export const SELECT_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown',
    description: 'The selected option value, `null` when nothing is selected.',
  },
  { name: 'placeholder', type: 'string', description: 'Shown while nothing is selected.' },
  ...OPTION_API,
  {
    name: 'showClear',
    type: 'boolean',
    default: 'false',
    description: 'Clear button that sets the value to `null`.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Spinner instead of the chevron.',
  },
  {
    name: 'checkmark',
    type: 'boolean',
    default: 'false',
    description: 'Check icon on the selected option.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config',
    description: 'Same heights as fxInput.',
  },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    name: 'inputId',
    type: 'string',
    default: 'generated',
    description: 'Id of the trigger, for `<label for>`.',
  },
  {
    name: 'ng-template[fxSelected]',
    type: 'template',
    description: 'Trigger content for the selected option, context: `$implicit` = option.',
  },
  {
    name: '--fx-option-list-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the popup list scrolls.',
  },
];
