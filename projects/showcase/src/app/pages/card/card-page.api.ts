import { ApiRow } from '../../shared';

export const CARD_API: ApiRow[] = [
  { name: 'header / subheader', type: 'string', description: 'Default header.' },
  { name: '[fxCardHeader]', type: 'Slot', description: 'Replaces the default header.' },
  { name: '[fxCardFooter]', type: 'Slot', description: 'Footer (flex, gap).' },
  {
    name: '--fx-card-radius / -padding / -bg',
    type: 'CSS',
    description: 'Radius, padding, background.',
  },
];
