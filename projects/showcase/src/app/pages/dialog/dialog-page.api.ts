import { ApiRow } from '../../shared';

export const DIALOG_API: ApiRow[] = [
  { name: 'data', type: 'D', description: 'Read it inside the dialog with injectDialogData<D>().' },
  {
    name: 'width',
    type: 'string',
    default: "'32rem'",
    description: 'Width (max. viewport − 2rem).',
  },
  {
    name: 'disableClose',
    type: 'boolean',
    default: 'false',
    description: 'Escape / backdrop do not close.',
  },
  { name: 'ariaLabel', type: 'string', description: 'Only needed without an fx-dialog header.' },
  {
    name: 'autoFocus',
    type: 'string',
    default: "'first-tabbable'",
    description: 'CSS selector or CDK value.',
  },
];

export const DIALOG_REF_API: ApiRow[] = [
  {
    name: 'ref.closed',
    type: 'Promise<R | undefined>',
    description: 'Result once the dialog is gone (after its leave animation).',
  },
  {
    name: 'ref.result / ref.isOpen',
    type: 'Signal',
    description: 'Result and state as signals; isOpen is false as soon as closing starts.',
  },
  { name: 'ref.close(result?)', type: 'method', description: 'Closes the dialog.' },
  {
    name: 'fx-dialog [header]',
    type: 'string',
    description: 'Title, automatically becomes the accessible name.',
  },
  {
    name: 'fx-dialog [closable]',
    type: 'boolean',
    default: 'true',
    description: 'Show the × button.',
  },
  { name: '[fxDialogFooter]', type: 'Slot', description: 'Button bar, right-aligned.' },
  {
    name: '--fx-dialog-padding / --fx-overlay-radius',
    type: 'CSS',
    description: 'Padding and radius.',
  },
];

export const CONFIRM_API: ApiRow[] = [
  { name: 'message', type: 'string', description: 'Required.' },
  { name: 'header', type: 'string', description: 'Title.' },
  {
    name: 'acceptLabel / rejectLabel',
    type: 'string',
    default: 'config.labels.accept / reject',
    description: 'Button texts.',
  },
  {
    name: 'severity',
    type: "'primary' | 'danger'",
    default: "'primary'",
    description: "danger: red button, focus on 'Cancel'.",
  },
];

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
  {
    name: '(shown) / (hidden)',
    type: 'output',
    description: 'After the dialog opened / when it starts closing.',
  },
  { name: '[fxDialogFooter]', type: 'Slot', description: 'Button bar, right-aligned.' },
  {
    name: '<ng-template fxDialogContent>',
    type: 'Slot',
    description:
      'Lazy body: only created while the dialog is open. Plain projected content is created with the parent.',
  },
];
