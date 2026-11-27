import { ApiRow } from '../../shared';

export const BUTTON_API: ApiRow[] = [
  {
    kind: 'input',
    name: 'severity',
    type: "'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger'",
    default: "'primary'",
    description: 'Color intent.',
  },
  {
    kind: 'input',
    name: 'variant',
    type: "'solid' | 'outlined' | 'text'",
    default: "'solid'",
    description: 'Appearance.',
  },
  {
    kind: 'input',
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config.size',
    description: 'Height and font size.',
  },
  {
    kind: 'input',
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Shows a spinner, disables the button, sets aria-busy.',
  },
  {
    kind: 'input',
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Also works for <a> (aria-disabled + tabindex -1).',
  },
  {
    kind: 'input',
    name: 'iconOnly',
    type: 'boolean',
    default: 'false',
    description: 'Square – remember to set aria-label!',
  },
  { kind: 'input', name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    kind: 'css',
    name: '--fx-button-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
];
