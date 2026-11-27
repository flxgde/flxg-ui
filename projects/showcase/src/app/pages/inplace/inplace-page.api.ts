import { ApiRow } from '../../shared';

export const INPLACE_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(active)]',
    type: 'boolean',
    default: 'false',
    description: 'Whether the content is shown instead of the display part.',
  },
  {
    kind: 'input',
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Blocks activation.',
  },
  {
    kind: 'input',
    name: 'closable',
    type: 'boolean',
    default: 'false',
    description: 'Shows a close button and lets Escape deactivate.',
  },
  {
    kind: 'output',
    name: '(activated)',
    type: 'void',
    description: 'Emits when the content was shown.',
  },
  {
    kind: 'output',
    name: '(deactivated)',
    type: 'void',
    description: 'Emits when the display part was restored.',
  },
  {
    kind: 'method',
    name: 'activate()',
    type: '() => void',
    description: 'Shows the content and moves focus into it.',
  },
  {
    kind: 'method',
    name: 'deactivate()',
    type: '() => void',
    description: 'Shows the display part and returns focus to it.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxInplaceDisplay]',
    type: 'Slot',
    description: 'Display part, rendered inside a button.',
  },
  {
    kind: 'template',
    name: 'ng-template[fxInplaceContent]',
    type: 'Slot',
    description: 'Content shown while active.',
  },
  {
    kind: 'css',
    name: '--fx-inplace-radius',
    type: 'CSS',
    description: 'Corner radius of the display button.',
  },
];
