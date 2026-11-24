import { ApiRow, ScCode } from '../../shared';

export const SPINNER_CODE: ScCode = {
  html: `<fx-spinner />
<fx-spinner size="2rem" label="Loading data" />
<fx-spinner style="--fx-spinner-color: var(--fx-success)" />`,
};

export const SPINNER_API: ApiRow[] = [
  { name: 'size', type: 'string', default: "'1em'", description: 'Any CSS length.' },
  { name: 'label', type: 'string', default: 'config.labels.loading', description: 'aria-label.' },
  { name: '--fx-spinner-color', type: 'CSS', default: 'currentColor', description: 'Color.' },
];
