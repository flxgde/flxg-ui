import { ApiRow } from '../../shared';

export const BUTTON_API: ApiRow[] = [
  {
    name: 'severity',
    type: "'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger'",
    default: "'primary'",
    description: 'Color intent.',
  },
  {
    name: 'variant',
    type: "'solid' | 'outlined' | 'text'",
    default: "'solid'",
    description: 'Appearance.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config.size',
    description: 'Height and font size.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Shows a spinner, disables the button, sets aria-busy.',
  },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Also works for <a> (aria-disabled + tabindex -1).',
  },
  {
    name: 'iconOnly',
    type: 'boolean',
    default: 'false',
    description: 'Square – remember to set aria-label!',
  },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    name: '--fx-button-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
];
