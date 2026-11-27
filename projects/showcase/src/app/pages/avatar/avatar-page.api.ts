import { ApiRow } from '../../shared';

export const AVATAR_API: ApiRow[] = [
  { kind: 'input', name: 'label', type: 'string', description: 'Text, usually initials.' },
  {
    kind: 'input',
    name: 'image',
    type: 'string',
    description: 'Image URL. If it fails to load, the label (or projected icon) is shown.',
  },
  {
    kind: 'input',
    name: 'alt',
    type: 'string',
    description: 'Alt text of the image, defaults to the label.',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'md'",
    description: '1.5 / 2 / 3 / 4 rem (PrimeNG normal = md, large = lg, xlarge = xl).',
  },
  {
    kind: 'input',
    name: 'shape',
    type: "'square' | 'circle'",
    default: "'square'",
    description: 'Shape.',
  },
  {
    kind: 'template',
    name: '[content]',
    type: 'Slot',
    description: 'Projected content (an icon) when there is no label.',
  },
  {
    kind: 'css',
    name: '--fx-avatar-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Square shape.',
  },
];
