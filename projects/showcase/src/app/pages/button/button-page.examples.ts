import { ApiRow, ScCode } from '../../shared';

export const BUTTON_CODE = {
  severities: {
    html: `<button fxButton>Primary</button>
<button fxButton severity="danger">Delete</button>`,
  },
  variants: {
    html: `<button fxButton variant="outlined" severity="secondary">Cancel</button>
<button fxButton variant="text">More</button>`,
  },
  sizes: {
    html: `<button fxButton size="sm">Small</button>
<button fxButton iconOnly aria-label="Add"><i class="pi pi-plus"></i></button>
<button fxButton fluid>Full width</button>`,
  },
  loading: {
    html: `<button fxButton [loading]="saving()" (click)="save()">Save</button>
<a fxButton routerLink="/home" variant="text">Home</a>`,
  },
  override: { html: `<button fxButton style="--fx-button-radius: 999px">Pill</button>` },
} satisfies Record<string, ScCode>;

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
