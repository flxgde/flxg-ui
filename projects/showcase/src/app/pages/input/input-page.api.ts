import { ApiRow } from '../../shared';

export const INPUT_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'fxSize',
    type: "'sm' | 'md' | 'lg'",
    default: 'config.size',
    description: 'Height and font size.',
  },
  {
    kind: 'input',
    name: 'invalid',
    type: 'boolean',
    default: 'false',
    description:
      'Error state + aria-invalid, shown together with touched. Automatic for ngModel, reactive forms and Signal Forms.',
  },
  { kind: 'input', name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    kind: 'css',
    name: '--fx-input-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
  {
    kind: 'css',
    name: '--fx-control-bg / -border',
    type: 'CSS',
    description: 'Tokens shared by all controls.',
  },
];
