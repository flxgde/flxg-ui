import { ApiRow, ScCode } from '../../shared';

export const FIELD_CODE = {
  icon: {
    html: `<fx-icon-field>
  <fx-input-icon><i class="pi pi-search"></i></fx-input-icon>
  <input fxInput placeholder="Search" />
</fx-icon-field>

<fx-icon-field>
  <input fxInput placeholder="Amount" />
  <fx-input-icon position="end">€</fx-input-icon>
</fx-icon-field>`,
  },
  group: {
    html: `<fx-input-group>
  <fx-input-group-addon>https://</fx-input-group-addon>
  <input fxInput placeholder="example.com" />
  <button fxButton>Go</button>
</fx-input-group>`,
  },
  float: {
    html: `<fx-float-label variant="over">
  <input fxInput id="name" [(ngModel)]="name" />
  <label for="name">Name</label>
</fx-float-label>`,
    ts: `// variant: 'over' (default) | 'in' | 'on'`,
  },
  signalForms: {
    html: `<fx-float-label variant="on">
  <input fxInput id="email" [formField]="f.email" />
  <label for="email">Email</label>
</fx-float-label>`,
    ts: `protected readonly model = signal({ email: '' });
protected readonly f = form(this.model, (p) => {
  required(p.email);
});`,
  },
  ifta: {
    html: `<fx-ifta-label>
  <input fxInput id="city" [(ngModel)]="city" />
  <label for="city">City</label>
</fx-ifta-label>`,
  },
} satisfies Record<string, ScCode>;

export const FIELD_API: ApiRow[] = [
  { name: 'fx-icon-field', type: 'Component', description: 'Wraps `fxInput` + `fx-input-icon`.' },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'IconField: full width.' },
  {
    name: 'fx-input-icon [position]',
    type: "'start' | 'end'",
    default: "'start'",
    description: 'Side of the icon; the input gets room for it automatically.',
  },
  {
    name: 'fx-input-group / fx-input-group-addon',
    type: 'Component',
    description: 'Joins inputs, buttons and addon cells into one control.',
  },
  {
    name: 'fx-float-label [variant]',
    type: "'over' | 'in' | 'on'",
    default: "'over'",
    description:
      'Needs `fxInput` or an @flxg/ui form control inside and a `<label for>`. Single-line fields.',
  },
  {
    name: 'fx-ifta-label',
    type: 'Component',
    description: 'Label always in the top left corner inside the field.',
  },
];
