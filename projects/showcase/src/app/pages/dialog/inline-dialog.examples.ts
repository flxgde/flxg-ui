import { ApiRow } from '../../shared';

export const INLINE_DIALOG_API: ApiRow[] = [
  {
    name: '[(visible)]',
    type: 'boolean',
    default: 'false',
    description: 'Open state, two-way. Escape, backdrop and × set it to false.',
  },
  { name: 'header', type: 'string', description: 'Title, becomes the accessible name.' },
  { name: 'closable', type: 'boolean', default: 'true', description: 'Show the × button.' },
  {
    name: 'closeOnEscape',
    type: 'boolean',
    default: 'true',
    description: 'Escape closes the dialog.',
  },
  {
    name: 'dismissableMask',
    type: 'boolean',
    default: 'false',
    description: 'A backdrop click closes the dialog.',
  },
  {
    name: 'width',
    type: 'string',
    default: "'32rem'",
    description: 'CSS width (max. viewport − 2rem).',
  },
  { name: '(shown) / (hidden)', type: 'output', description: 'After the dialog opened / closed.' },
  { name: '[fxDialogFooter]', type: 'Slot', description: 'Button bar, right-aligned.' },
  {
    name: '<ng-template fxDialogContent>',
    type: 'Slot',
    description:
      'Lazy body: only created while the dialog is open. Plain projected content is created with the parent.',
  },
];
