import { ApiRow } from '../../shared';

export const DIALOG_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'data',
    type: 'D',
    description: 'Read it inside the dialog with injectDialogData<D>().',
  },
  {
    kind: 'input',
    name: 'width',
    type: 'string',
    default: "'32rem'",
    description: 'Width (max. viewport − 2rem).',
  },
  {
    kind: 'input',
    name: 'disableClose',
    type: 'boolean',
    default: 'false',
    description: 'Escape / backdrop do not close.',
  },
  {
    kind: 'input',
    name: 'ariaLabel',
    type: 'string',
    description: 'Only needed without an fx-dialog header.',
  },
  {
    kind: 'input',
    name: 'autoFocus',
    type: 'string',
    default: 'first content element',
    description:
      'CSS selector or CDK value. Default: first tabbable element of the dialog content (not the close button), else any tabbable element, else the dialog.',
  },
];

export const DIALOG_REF_API: ApiRow[] = [
  {
    kind: 'property',
    name: 'ref.closed',
    type: 'Promise<R | undefined>',
    description: 'Result once the dialog is gone (after its leave animation).',
  },
  {
    kind: 'property',
    name: 'ref.result / ref.isOpen',
    type: 'Signal',
    description: 'Result and state as signals; isOpen is false as soon as closing starts.',
  },
  { kind: 'method', name: 'ref.close(result?)', type: 'method', description: 'Closes the dialog.' },
  {
    kind: 'input',
    name: 'fx-dialog [header]',
    type: 'string',
    description: 'Title, automatically becomes the accessible name.',
  },
  {
    kind: 'input',
    name: 'fx-dialog [closable]',
    type: 'boolean',
    default: 'true',
    description: 'Show the × button.',
  },
  {
    kind: 'template',
    name: '[fxDialogFooter]',
    type: 'Slot',
    description: 'Button bar, right-aligned.',
  },
  {
    kind: 'css',
    name: '--fx-dialog-padding / --fx-overlay-radius',
    type: 'CSS',
    description: 'Padding and radius.',
  },
];

export const CONFIRM_API: ApiRow[] = [
  { kind: 'input', name: 'message', type: 'string', description: 'Required.' },
  { kind: 'input', name: 'header', type: 'string', description: 'Title.' },
  {
    kind: 'input',
    name: 'acceptLabel / rejectLabel',
    type: 'string',
    default: 'config.labels.accept / reject',
    description: 'Button texts.',
  },
  {
    kind: 'input',
    name: 'severity',
    type: "'primary' | 'danger'",
    default: "'primary'",
    description: "danger: red button, focus on 'Cancel'.",
  },
];
