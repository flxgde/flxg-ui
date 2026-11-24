import { ApiRow, ScCode } from '../../shared';

export const INPUT_CODE = {
  basic: { html: `<input fxInput placeholder="Name" formControlName="name" />` },
  sizes: {
    html: `<input fxInput fxSize="sm" />  <!-- 'size' is a native attribute, hence fxSize -->`,
  },
  states: {
    html: `<input fxInput disabled />
<input fxInput readonly />
<input fxInput [invalid]="hasError()" [touched]="wasTouched()" />
<!-- automatic with ngModel / reactive forms (.ng-invalid.ng-touched) and Signal Forms ([formField]) -->`,
  },
  fluid: {
    html: `<textarea fxInput fluid rows="3"></textarea>
<select fxInput fluid>…</select>`,
  },
} satisfies Record<string, ScCode>;

export const INPUT_API: ApiRow[] = [
  {
    name: 'fxSize',
    type: "'sm' | 'md' | 'lg'",
    default: 'config.size',
    description: 'Height and font size.',
  },
  {
    name: 'invalid',
    type: 'boolean',
    default: 'false',
    description:
      'Error state + aria-invalid, shown together with touched. Automatic for ng-invalid.ng-touched and Signal Forms.',
  },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    name: '--fx-input-radius',
    type: 'CSS',
    default: 'var(--fx-radius)',
    description: 'Corner radius.',
  },
  {
    name: '--fx-control-bg / -border',
    type: 'CSS',
    description: 'Tokens shared by all controls.',
  },
];
