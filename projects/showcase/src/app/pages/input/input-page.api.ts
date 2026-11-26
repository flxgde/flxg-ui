import { ApiRow } from '../../shared';

export const INPUT_API: ApiRow[] = [
  {
    name: 'fxSize',
    type: "'sm' | 'md' | 'lg'",
    default: 'config.size',
    description: 'Height and font size.',
  },
  {
    name: 'invalid',
    type: 'boolean',
    default: 'false',
    description:
      'Error state + aria-invalid, shown together with touched. Automatic for ng-invalid.ng-touched and Signal Forms.',
  },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    name: '--fx-input-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
  {
    name: '--fx-control-bg / -border',
    type: 'CSS',
    description: 'Tokens shared by all controls.',
  },
];
