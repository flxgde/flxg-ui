import { ApiRow, OPTION_API } from '../../shared';

export const LISTBOX_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown',
    description: 'Single: the option value or `null`. Multiple: an array.',
  },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Array value.' },
  {
    name: 'checkbox',
    type: 'boolean',
    default: 'false',
    description: 'Checkboxes with `multiple`.',
  },
  ...OPTION_API,
  {
    name: '--fx-listbox-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the list scrolls.',
  },
];
