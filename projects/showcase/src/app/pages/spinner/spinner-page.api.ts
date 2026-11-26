import { ApiRow } from '../../shared';

export const SPINNER_API: ApiRow[] = [
  { name: 'size', type: 'string', default: "'1em'", description: 'Any CSS length.' },
  { name: 'label', type: 'string', default: 'config.labels.loading', description: 'aria-label.' },
  { name: '--fx-spinner-color', type: 'CSS', default: 'currentColor', description: 'Color.' },
];
