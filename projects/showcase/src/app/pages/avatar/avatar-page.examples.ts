import { ApiRow, ScCode } from '../../shared';

export const AVATAR_CODE = {
  basic: {
    html: `<fx-avatar label="AL" />
<fx-avatar label="AL" shape="circle" size="lg" />
<fx-avatar image="/ada.png" alt="Ada Lovelace" shape="circle" size="xl" />
<fx-avatar><svg>…</svg></fx-avatar>`,
  },
} satisfies Record<string, ScCode>;

export const AVATAR_API: ApiRow[] = [
  { name: 'label', type: 'string', description: 'Text, usually initials.' },
  {
    name: 'image',
    type: 'string',
    description: 'Image URL. If it fails to load, the label (or projected icon) is shown.',
  },
  { name: 'alt', type: 'string', description: 'Alt text of the image, defaults to the label.' },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'md'",
    description: '1.5 / 2 / 3 / 4 rem (PrimeNG normal = md, large = lg, xlarge = xl).',
  },
  {
    name: 'shape',
    type: "'square' | 'circle'",
    default: "'square'",
    description: 'Shape.',
  },
  {
    name: '[content]',
    type: 'Slot',
    description: 'Projected content (an icon) when there is no label.',
  },
  {
    name: '--fx-avatar-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Square shape.',
  },
];
