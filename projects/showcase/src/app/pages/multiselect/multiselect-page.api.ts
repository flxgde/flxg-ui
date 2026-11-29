import { ApiRow, OPTION_API } from '../../shared';

export const MULTISELECT_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'unknown[]',
    description: 'The selected option values in the order of the options; `null` becomes `[]`.',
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
    name: 'display',
    type: "'comma' | 'chip'",
    default: "'comma'",
    description: 'Comma separated text or removable chips.',
  },
  {
    kind: 'input',
    name: 'maxSelectedLabels',
    type: 'number',
    default: '3',
    description: 'More selected options are summarized by `selectedItemsLabel`.',
  },
  {
    kind: 'input',
    name: 'selectedItemsLabel',
    type: 'string',
    default: 'labels.itemsSelected',
    description: '`{0}` is replaced by the number of selected options.',
  },
  {
    kind: 'input',
    name: 'showToggleAll',
    type: 'boolean',
    default: 'true',
    description: 'Header checkbox for the filtered, enabled options (hidden with selectionLimit).',
  },
  {
    kind: 'input',
    name: 'selectionLimit',
    type: 'number',
    description: 'Maximum number of selected options; the others become disabled.',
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
    description:
      'Id of the trigger. `<label for>` does not name it (the trigger is a `div`): use `aria-labelledby`.',
  },
  {
    kind: 'input',
    name: 'aria-labelledby',
    type: 'string',
    default: '–',
    description: 'Id of the element that names the trigger.',
  },
  {
    kind: 'css',
    name: '--fx-option-list-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the popup list scrolls.',
  },
];
