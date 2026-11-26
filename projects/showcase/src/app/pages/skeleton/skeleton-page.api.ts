import { ApiRow } from '../../shared';

export const SKELETON_API: ApiRow[] = [
  {
    name: 'width / height',
    type: 'string',
    default: "'100%' / '1rem'",
    description: 'CSS lengths.',
  },
  { name: 'size', type: 'string', description: 'Width and height at once (wins over both).' },
  {
    name: 'shape',
    type: "'rectangle' | 'circle'",
    default: "'rectangle'",
    description: 'Shape.',
  },
  {
    name: 'animation',
    type: "'pulse' | 'none'",
    default: "'pulse'",
    description: 'Pulses unless the user prefers reduced motion.',
  },
  { name: 'borderRadius', type: 'string', description: 'CSS border radius.' },
  { name: '--fx-skeleton-bg / -radius', type: 'CSS', description: 'Appearance.' },
];
