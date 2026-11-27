import { ApiRow } from '../../shared';

export const INLINE_DIALOG_API: ApiRow[] = [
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
    name: 'closable',
    type: 'boolean',
    default: 'true',
    description: 'Show the × button.',
  },
  {
    kind: 'input',
    name: 'closeOnEscape',
    type: 'boolean',
    default: 'true',
    description: 'Escape closes the dialog.',
  },
  {
    kind: 'input',
    name: 'dismissableMask',
    type: 'boolean',
    default: 'false',
    description: 'A backdrop click closes the dialog.',
  },
  {
    kind: 'input',
    name: 'width',
    type: 'string',
    default: "'32rem'",
    description: 'CSS width (max. viewport − 2rem).',
  },
  {
    kind: 'output',
    name: '(shown) / (hidden)',
    type: 'output',
    description: 'After the dialog opened / when it starts closing.',
  },
  {
    kind: 'template',
    name: '[fxDialogFooter]',
    type: 'Slot',
    description: 'Button bar, right-aligned.',
  },
  {
    kind: 'template',
    name: '<ng-template fxDialogContent>',
    type: 'Slot',
    description:
      'Lazy body: only created while the dialog is open. Plain projected content is created with the parent.',
  },
];
