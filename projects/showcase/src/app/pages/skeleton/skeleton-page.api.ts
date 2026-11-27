import { ApiRow } from '../../shared';

export const SKELETON_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'width / height',
    type: 'string',
    default: "'100%' / '1rem'",
    description: 'CSS lengths.',
  },
  {
    kind: 'input',
    name: 'size',
    type: 'string',
    description: 'Width and height at once (wins over both).',
  },
  {
    kind: 'input',
    name: 'shape',
    type: "'rectangle' | 'circle'",
    default: "'rectangle'",
    description: 'Shape.',
  },
  {
    kind: 'input',
    name: 'animation',
    type: "'pulse' | 'none'",
    default: "'pulse'",
    description: 'Pulses unless the user prefers reduced motion.',
  },
  { kind: 'input', name: 'borderRadius', type: 'string', description: 'CSS border radius.' },
  { kind: 'css', name: '--fx-skeleton-bg / -radius', type: 'CSS', description: 'Appearance.' },
];
