import { ApiRow } from '../../shared';

export const DIVIDER_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'layout',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Orientation (`aria-orientation` follows).',
  },
  {
    kind: 'input',
    name: 'type',
    type: "'solid' | 'dashed' | 'dotted'",
    default: "'solid'",
    description: 'Line style.',
  },
  {
    kind: 'input',
    name: 'align',
    type: "'start' | 'center' | 'end'",
    default: "'center'",
    description: 'Where projected content sits on the line (start = left / top).',
  },
  {
    kind: 'css',
    name: '--fx-divider-color',
    type: 'CSS',
    default: 'var(--fx-border)',
    description: 'Line color.',
  },
];
