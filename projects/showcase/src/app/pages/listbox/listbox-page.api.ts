import { ApiRow, OPTION_API } from '../../shared';

export const LISTBOX_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'unknown',
    description: 'Single: the option value or `null`. Multiple: an array.',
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
    name: 'checkbox',
    type: 'boolean',
    default: 'false',
    description: 'Checkboxes with `multiple`.',
  },
  ...OPTION_API,
  {
    kind: 'css',
    name: '--fx-listbox-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the list scrolls.',
  },
];
