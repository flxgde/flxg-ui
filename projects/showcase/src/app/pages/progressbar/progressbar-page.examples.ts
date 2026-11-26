import { ApiRow, ScCode } from '../../shared';

export const PROGRESSBAR_CODE = {
  basic: {
    html: `<fx-progressbar [value]="progress()" aria-label="Upload" />`,
    ts: `import { FxProgressbar } from '@flxg/ui/progressbar';

protected readonly progress = signal(40);`,
  },
  indeterminate: {
    html: `<fx-progressbar mode="indeterminate" aria-label="Loading data" />`,
  },
  options: {
    html: `<fx-progressbar [value]="60" [showValue]="false" aria-label="Storage used" />
<fx-progressbar [value]="70" unit="% of files" color="var(--fx-success)" aria-label="Files" />`,
  },
  height: {
    html: `<fx-progressbar class="[--fx-progressbar-height:1.75rem]" [value]="75" aria-label="Profile completion" />`,
    css: `/* or globally */
fx-progressbar { --fx-progressbar-height: 1rem; --fx-progressbar-color: var(--fx-info); }`,
  },
} satisfies Record<string, ScCode>;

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
