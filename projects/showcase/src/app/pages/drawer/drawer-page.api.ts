import { ApiRow } from '../../shared';

export const DRAWER_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(visible)]',
    type: 'boolean',
    default: 'false',
    description: 'Open state, two-way. Escape, backdrop and × set it to false.',
  },
  {
    kind: 'input',
    name: 'header',
    type: 'string',
    description: 'Title, becomes the accessible name.',
  },
  {
    kind: 'input',
    name: 'position',
    type: "'left' | 'right' | 'top' | 'bottom' | 'full'",
    default: "'left'",
    description: 'Edge it slides in from; left / right follow the text direction.',
  },
  {
    kind: 'input',
    name: 'size',
    type: 'string',
    default: "'20rem'",
    description: 'Width (left / right) or height (top / bottom).',
  },
  {
    kind: 'input',
    name: 'modal',
    type: 'boolean',
    default: 'true',
    description:
      'false: no backdrop, the page stays visible. Focus is still trapped (unlike PrimeNG).',
  },
  {
    kind: 'input',
    name: 'dismissible',
    type: 'boolean',
    default: 'true',
    description: 'A backdrop click closes the drawer.',
  },
  {
    kind: 'input',
    name: 'closeOnEscape',
    type: 'boolean',
    default: 'true',
    description: 'Escape closes the drawer.',
  },
  {
    kind: 'input',
    name: 'showCloseIcon',
    type: 'boolean',
    default: 'true',
    description: 'Show the × button.',
  },
  {
    kind: 'output',
    name: '(shown) / (hidden)',
    type: 'output',
    description: 'After the drawer opened / closed.',
  },
  {
    kind: 'template',
    name: '[fxDrawerFooter]',
    type: 'Slot',
    description: 'Button bar, right-aligned.',
  },
  {
    kind: 'css',
    name: '--fx-drawer-padding',
    type: 'CSS',
    default: '1.25rem',
    description: 'Padding of header, body and footer.',
  },
];
