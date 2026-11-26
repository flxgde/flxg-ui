import { ApiRow } from '../../shared';

export const TOGGLE_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'boolean',
    default: 'false',
    description: 'State. Alternatively ngModel / formControl.',
  },
  {
    name: 'disabled / invalid / required',
    type: 'boolean',
    default: 'false',
    description: 'Error styling is shown once the control is touched (invalid && touched).',
  },
  { name: 'inputId / aria-label', type: 'string', description: 'Set on the internal button.' },
  {
    name: '--fx-toggle-width / -height',
    type: 'CSS',
    default: '2.25rem / 1.25rem',
    description: 'Dimensions.',
  },
  { name: '--fx-toggle-knob', type: 'CSS', default: 'white', description: 'Knob color.' },
];
