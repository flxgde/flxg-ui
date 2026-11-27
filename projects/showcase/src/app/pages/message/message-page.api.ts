import { ApiRow } from '../../shared';

export const MESSAGE_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'severity',
    type: 'FxSeverity',
    default: "'info'",
    description: 'Color and icon.',
  },
  {
    kind: 'input',
    name: 'variant',
    type: "'subtle' | 'outlined' | 'simple'",
    default: "'subtle'",
    description: '`simple` has no box, only colored text (validation errors).',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: 'Size.',
  },
  {
    kind: 'input',
    name: 'text',
    type: 'string',
    description: 'Text (alternatively projected content).',
  },
  {
    kind: 'input',
    name: 'icon',
    type: 'boolean',
    default: 'true',
    description: 'Show the severity icon.',
  },
  {
    kind: 'template',
    name: '[fxMessageIcon]',
    type: 'Slot',
    description: 'Project your own icon element to replace the severity icon.',
  },
  {
    kind: 'input',
    name: 'closable',
    type: 'boolean',
    default: 'false',
    description: 'Shows a close button.',
  },
  {
    kind: 'input',
    name: 'life',
    type: 'number',
    default: '0',
    description: 'Hides the message after this many ms; 0 keeps it.',
  },
  {
    kind: 'output',
    name: '(closed)',
    type: 'void',
    description: 'Closed by the button or by `life`.',
  },
  {
    kind: 'css',
    name: '--fx-message-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
];
