import { ApiRow } from '../../shared';

export const MESSAGE_API: ApiRow[] = [
  { name: 'severity', type: 'FxSeverity', default: "'info'", description: 'Color and icon.' },
  {
    name: 'variant',
    type: "'subtle' | 'outlined' | 'simple'",
    default: "'subtle'",
    description: '`simple` has no box, only colored text (validation errors).',
  },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size.' },
  { name: 'text', type: 'string', description: 'Text (alternatively projected content).' },
  { name: 'icon', type: 'boolean', default: 'true', description: 'Show the severity icon.' },
  {
    name: '[fxMessageIcon]',
    type: 'Slot',
    description: 'Project your own icon element to replace the severity icon.',
  },
  { name: 'closable', type: 'boolean', default: 'false', description: 'Shows a close button.' },
  {
    name: 'life',
    type: 'number',
    default: '0',
    description: 'Hides the message after this many ms; 0 keeps it.',
  },
  { name: '(closed)', type: 'void', description: 'Closed by the button or by `life`.' },
  {
    name: '--fx-message-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
];
