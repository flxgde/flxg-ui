import { ApiRow, ScCode } from '../../shared';

export const MESSAGE_CODE = {
  severities: {
    html: `<fx-message severity="success">Saved</fx-message>
<fx-message severity="danger" text="Something went wrong" />`,
  },
  variants: {
    html: `<fx-message variant="subtle">Subtle (default)</fx-message>
<fx-message variant="outlined">Outlined</fx-message>
<fx-message variant="simple">Simple – colored text only</fx-message>`,
  },
  error: {
    html: `<input fxInput name="name" [(ngModel)]="name" required #model="ngModel" />
@if (model.invalid && model.touched) {
  <fx-message severity="danger" variant="simple" size="sm">Name is required</fx-message>
}`,
  },
  closable: {
    html: `<fx-message severity="warn" closable (closed)="dismissed()">Closable</fx-message>
<fx-message severity="info" [life]="5000">Hides itself after 5 s</fx-message>`,
  },
  icon: {
    html: `<fx-message>
  <i fxMessageIcon class="pi pi-bell"></i>
  Custom icon
</fx-message>
<fx-message [icon]="false">No icon</fx-message>`,
  },
} satisfies Record<string, ScCode>;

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
