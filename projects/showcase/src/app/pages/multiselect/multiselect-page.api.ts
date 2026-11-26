import { ApiRow, OPTION_API } from '../../shared';

export const MULTISELECT_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown[]',
    description: 'The selected option values in the order of the options; `null` becomes `[]`.',
  },
  { name: 'placeholder', type: 'string', description: 'Shown while nothing is selected.' },
  ...OPTION_API,
  {
    name: 'display',
    type: "'comma' | 'chip'",
    default: "'comma'",
    description: 'Comma separated text or removable chips.',
  },
  {
    name: 'maxSelectedLabels',
    type: 'number',
    default: '3',
    description: 'More selected options are summarized by `selectedItemsLabel`.',
  },
  {
    name: 'selectedItemsLabel',
    type: 'string',
    default: 'labels.itemsSelected',
    description: '`{0}` is replaced by the number of selected options.',
  },
  {
    name: 'showToggleAll',
    type: 'boolean',
    default: 'true',
    description: 'Header checkbox for the filtered, enabled options (hidden with selectionLimit).',
  },
  {
    name: 'selectionLimit',
    type: 'number',
    description: 'Maximum number of selected options; the others become disabled.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Spinner instead of the chevron.',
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
    name: '--fx-option-list-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the popup list scrolls.',
  },
];
