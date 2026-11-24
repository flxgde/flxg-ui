import { ApiRow, ScCode } from '../../shared';

export const TOGGLE_CODE = {
  basic: {
    html: `<fx-toggle [(value)]="notifications">Notifications</fx-toggle>
<fx-toggle formControlName="active" aria-label="Active" />`,
  },
  states: { html: `<fx-toggle style="--fx-toggle-width: 3rem; --fx-toggle-height: 1.625rem" />` },
} satisfies Record<string, ScCode>;

export const TOGGLE_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'boolean',
    default: 'false',
    description: 'State. Alternatively ngModel / formControl.',
  },
  {
    name: 'disabled / invalid / required',
    type: 'boolean',
    default: 'false',
    description: 'Error styling is shown once the control is touched (invalid && touched).',
  },
  { name: 'inputId / aria-label', type: 'string', description: 'Set on the internal button.' },
  {
    name: '--fx-toggle-width / -height',
    type: 'CSS',
    default: '2.25rem / 1.25rem',
    description: 'Dimensions.',
  },
  { name: '--fx-toggle-knob', type: 'CSS', default: 'white', description: 'Knob color.' },
];
