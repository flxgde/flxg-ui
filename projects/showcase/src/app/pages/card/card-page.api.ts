import { ApiRow } from '../../shared';

export const CARD_API: ApiRow[] = [
  { kind: 'input', name: 'header / subheader', type: 'string', description: 'Default header.' },
  {
    kind: 'template',
    name: '[fxCardHeader]',
    type: 'Slot',
    description: 'Replaces the default header.',
  },
  { kind: 'template', name: '[fxCardFooter]', type: 'Slot', description: 'Footer (flex, gap).' },
  {
    kind: 'css',
    name: '--fx-card-radius / -padding / -bg',
    type: 'CSS',
    description: 'Radius, padding, background.',
  },
];
