import { ApiRow } from '../../shared';

export const SPINNER_API: ApiRow[] = [
  { kind: 'input', name: 'size', type: 'string', default: "'1em'", description: 'Any CSS length.' },
  {
    kind: 'input',
    name: 'label',
    type: 'string',
    default: 'config.labels.loading',
    description: 'aria-label.',
  },
  {
    kind: 'css',
    name: '--fx-spinner-color',
    type: 'CSS',
    default: 'currentColor',
    description: 'Color.',
  },
];
