import { ApiRow } from '../../shared';

export const TAG_API: ApiRow[] = [
  { name: 'severity', type: 'FxSeverity', default: "'primary'", description: 'Color.' },
  {
    name: 'variant',
    type: "'subtle' | 'solid' | 'outlined'",
    default: "'subtle'",
    description: 'Appearance.',
  },
  {
    name: 'value',
    type: 'string | number',
    description: 'Text (alternatively projected content).',
  },
  { name: 'rounded', type: 'boolean', default: 'false', description: 'Pill shape.' },
  {
    name: '--fx-tag-radius',
    type: 'CSS',
    default: 'var(--fx-radius-sm)',
    description: 'Corner radius.',
  },
];

export const TAG_BADGE_API: ApiRow[] = [
  { name: 'value', type: 'string | number', description: 'Without a value a dot is shown.' },
  { name: 'severity', type: 'FxSeverity', default: "'primary'", description: 'Color.' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size.' },
];

export const TAG_OVERLAY_API: ApiRow[] = [
  {
    name: 'value',
    type: 'string | number',
    description:
      'Without a value a dot is shown. The badge sits on the top right corner of the content.',
  },
  { name: 'severity', type: 'FxSeverity', default: "'primary'", description: 'Color.' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size.' },
];
