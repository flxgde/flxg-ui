import { ApiRow, ScCode } from '../../shared';

export const CHECKBOX_CODE = {
  basic: {
    html: `<fx-checkbox [(value)]="accepted">Accept terms</fx-checkbox>
<fx-checkbox formControlName="newsletter">Newsletter</fx-checkbox>`,
  },
  indeterminate: {
    html: `<fx-checkbox [value]="all()" [indeterminate]="some()" (valueChange)="setAll($event)">All</fx-checkbox>`,
  },
  states: {
    html: `<fx-checkbox disabled>Disabled</fx-checkbox>
<fx-checkbox invalid [touched]="true">Invalid</fx-checkbox>
<fx-checkbox aria-label="Select row" />`,
  },
} satisfies Record<string, ScCode>;

export const CHECKBOX_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'boolean',
    default: 'false',
    description: 'State. Alternatively ngModel / formControl.',
  },
  {
    name: '[(indeterminate)]',
    type: 'boolean',
    default: 'false',
    description: 'Mixed state, cleared when the user toggles.',
  },
  {
    name: 'disabled / invalid / required',
    type: 'boolean',
    default: 'false',
    description: 'Error styling is shown once the control is touched (invalid && touched).',
  },
  {
    name: 'name / inputId / aria-label',
    type: 'string',
    description: 'Forwarded to the native input.',
  },
  {
    name: '[(touched)]',
    type: 'boolean',
    default: 'false',
    description: 'Set on blur.',
  },
  {
    name: '--fx-checkbox-size / -radius',
    type: 'CSS',
    default: '1.125rem / var(--fx-radius-sm)',
    description: 'Size and radius.',
  },
];
