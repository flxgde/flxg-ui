import { ApiRow } from '../../shared';

export const DRAWER_API: ApiRow[] = [
  {
    name: '[(visible)]',
    type: 'boolean',
    default: 'false',
    description: 'Open state, two-way. Escape, backdrop and × set it to false.',
  },
  { name: 'header', type: 'string', description: 'Title, becomes the accessible name.' },
  {
    name: 'position',
    type: "'left' | 'right' | 'top' | 'bottom' | 'full'",
    default: "'left'",
    description: 'Edge it slides in from; left / right follow the text direction.',
  },
  {
    name: 'size',
    type: 'string',
    default: "'20rem'",
    description: 'Width (left / right) or height (top / bottom).',
  },
  {
    name: 'modal',
    type: 'boolean',
    default: 'true',
    description:
      'false: no backdrop, the page stays visible. Focus is still trapped (unlike PrimeNG).',
  },
  {
    name: 'dismissible',
    type: 'boolean',
    default: 'true',
    description: 'A backdrop click closes the drawer.',
  },
  {
    name: 'closeOnEscape',
    type: 'boolean',
    default: 'true',
    description: 'Escape closes the drawer.',
  },
  { name: 'showCloseIcon', type: 'boolean', default: 'true', description: 'Show the × button.' },
  { name: '(shown) / (hidden)', type: 'output', description: 'After the drawer opened / closed.' },
  { name: '[fxDrawerFooter]', type: 'Slot', description: 'Button bar, right-aligned.' },
  {
    name: '--fx-drawer-padding',
    type: 'CSS',
    default: '1.25rem',
    description: 'Padding of header, body and footer.',
  },
];
