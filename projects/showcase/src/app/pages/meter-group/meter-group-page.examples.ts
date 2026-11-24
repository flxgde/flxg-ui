import { ApiRow, ScCode } from '../../shared';

export const METER_GROUP_CODE = {
  basic: {
    html: `<fx-meter-group [value]="storage" />`,
    ts: `protected readonly storage: FxMeterItem[] = [
  { label: 'Apps', value: 16 },
  { label: 'Messages', value: 8, severity: 'success' },
  { label: 'Media', value: 24, severity: 'warn' },
  { label: 'System', value: 10, color: '#8b5cf6' },
];`,
  },
  options: {
    html: `<fx-meter-group [value]="storage" [max]="200" labelPosition="start" />
<fx-meter-group [value]="storage" labelPosition="none" />`,
  },
} satisfies Record<string, ScCode>;

export const METER_GROUP_API: ApiRow[] = [
  {
    name: 'value',
    type: 'FxMeterItem[]',
    description:
      '`{ label, value, severity?, color? }`. Without severity or color the segments cycle through the severities.',
  },
  { name: 'max', type: 'number', default: '100', description: 'Value that fills the whole bar.' },
  {
    name: 'labelPosition',
    type: "'start' | 'end' | 'none'",
    default: "'end'",
    description: 'Legend above, below or hidden.',
  },
];
