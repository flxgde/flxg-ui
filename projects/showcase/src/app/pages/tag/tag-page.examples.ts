import { ApiRow, ScCode } from '../../shared';

export const TAG_CODE = {
  tag: {
    html: `<fx-tag severity="success">Active</fx-tag>
<fx-tag severity="danger" variant="solid" rounded [value]="status()" />`,
  },
  badge: {
    html: `<fx-badge [value]="unread()" severity="danger" />
<fx-badge severity="success" />  <!-- dot -->`,
  },
  overlay: {
    html: `<fx-overlay-badge [value]="unread()" severity="danger">
  <button fxButton iconOnly aria-label="Notifications">…</button>
</fx-overlay-badge>
<fx-overlay-badge severity="success">…</fx-overlay-badge>  <!-- dot -->`,
  },
} satisfies Record<string, ScCode>;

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
