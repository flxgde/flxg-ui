import { ApiRow } from '../../shared';

export const CHECKBOX_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'boolean',
    default: 'false',
    description: 'State. Alternatively ngModel / formControl.',
  },
  {
    kind: 'input',
    name: '[(indeterminate)]',
    type: 'boolean',
    default: 'false',
    description: 'Mixed state, cleared when the user toggles.',
  },
  {
    kind: 'input',
    name: 'disabled / invalid / required',
    type: 'boolean',
    default: 'false',
    description: 'Error styling is shown once the control is touched (invalid && touched).',
  },
  {
    kind: 'input',
    name: 'name / inputId / aria-label',
    type: 'string',
    description: 'Forwarded to the native input.',
  },
  {
    kind: 'input',
    name: '[(touched)]',
    type: 'boolean',
    default: 'false',
    description: 'Set on blur.',
  },
  {
    kind: 'css',
    name: '--fx-checkbox-size / -radius',
    type: 'CSS',
    default: '1.125rem / var(--fx-radius-sm)',
    description: 'Size and radius.',
  },
];
