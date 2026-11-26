import { ApiRow } from '../../shared';

export const DIVIDER_API: ApiRow[] = [
  {
    name: 'layout',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Orientation (`aria-orientation` follows).',
  },
  {
    name: 'type',
    type: "'solid' | 'dashed' | 'dotted'",
    default: "'solid'",
    description: 'Line style.',
  },
  {
    name: 'align',
    type: "'start' | 'center' | 'end'",
    default: "'center'",
    description: 'Where projected content sits on the line (start = left / top).',
  },
  {
    name: '--fx-divider-color',
    type: 'CSS',
    default: 'var(--fx-border)',
    description: 'Line color.',
  },
];
