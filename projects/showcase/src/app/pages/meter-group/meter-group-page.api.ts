import { ApiRow } from '../../shared';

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
