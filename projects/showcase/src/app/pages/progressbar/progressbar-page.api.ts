import { ApiRow } from '../../shared';

export const PROGRESSBAR_API: ApiRow[] = [
  {
    name: 'value',
    type: 'number',
    default: '0',
    description: 'Progress from 0 to 100. Values outside the range are clamped.',
  },
  {
    name: 'mode',
    type: "'determinate' | 'indeterminate'",
    default: "'determinate'",
    description:
      'Indeterminate shows a sweeping segment without `aria-valuenow`; with `prefers-reduced-motion` the segment stands still.',
  },
  {
    name: 'showValue',
    type: 'boolean',
    default: 'true',
    description:
      'Shows value and unit inside the bar (determinate). Without it the bar is thinner.',
  },
  { name: 'unit', type: 'string', default: "'%'", description: 'Appended to the value.' },
  {
    name: 'color',
    type: 'string',
    description: 'Any CSS color for the bar. Alternatively set `--fx-progressbar-color`.',
  },
  {
    name: '--fx-progressbar-height',
    type: 'CSS variable',
    default: '1.25rem / 0.5rem',
    description: 'Height of the bar (smaller default without label).',
  },
];
