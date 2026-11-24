import { ApiRow, ScCode } from '../../shared';

export const RADIO_CODE = {
  basic: {
    html: `<fx-radio-group [(value)]="color" aria-label="Color">
  <fx-radio value="red">Red</fx-radio>
  <fx-radio value="green">Green</fx-radio>
</fx-radio-group>`,
  },
  objects: {
    html: `<fx-radio-group orientation="vertical" formControlName="plan" [compareWith]="byId">
  @for (p of plans; track p.id) {
    <fx-radio [value]="p">{{ p.name }}</fx-radio>
  }
</fx-radio-group>`,
  },
} satisfies Record<string, ScCode>;

export const RADIO_GROUP_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'T | null',
    default: 'null',
    description: 'Selected value. Alternatively ngModel / formControl.',
  },
  {
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Layout direction.',
  },
  {
    name: 'compareWith',
    type: '(a, b) => boolean',
    default: 'Object.is',
    description: 'Equality check, e.g. for objects.',
  },
  { name: 'name', type: 'string', default: 'auto', description: 'Name of the native radios.' },
  {
    name: 'disabled / invalid',
    type: 'boolean',
    default: 'false',
    description: 'Applies to all radios.',
  },
];

export const RADIO_API: ApiRow[] = [
  { name: 'value', type: 'T', description: 'Required. Value of this option.' },
  {
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Disable a single option.',
  },
  { name: '--fx-radio-size', type: 'CSS', default: '1.125rem', description: 'Size.' },
];
