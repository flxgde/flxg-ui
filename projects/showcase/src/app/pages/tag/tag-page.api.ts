import { ApiRow } from '../../shared';

export const TAG_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'severity',
    type: 'FxSeverity',
    default: "'primary'",
    description: 'Color.',
  },
  {
    kind: 'input',
    name: 'variant',
    type: "'subtle' | 'solid' | 'outlined'",
    default: "'subtle'",
    description: 'Appearance.',
  },
  {
    kind: 'input',
    name: 'value',
    type: 'string | number',
    description: 'Text (alternatively projected content).',
  },
  { kind: 'input', name: 'rounded', type: 'boolean', default: 'false', description: 'Pill shape.' },
  {
    kind: 'css',
    name: '--fx-tag-radius',
    type: 'CSS',
    default: 'var(--fx-radius-sm)',
    description: 'Corner radius.',
  },
];

export const TAG_BADGE_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'value',
    type: 'string | number',
    description: 'Without a value a dot is shown.',
  },
  {
    kind: 'input',
    name: 'severity',
    type: 'FxSeverity',
    default: "'primary'",
    description: 'Color.',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: 'Size.',
  },
];

export const TAG_OVERLAY_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'value',
    type: 'string | number',
    description:
      'Without a value a dot is shown. The badge sits on the top right corner of the content.',
  },
  {
    kind: 'input',
    name: 'severity',
    type: 'FxSeverity',
    default: "'primary'",
    description: 'Color.',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: 'Size.',
  },
];
