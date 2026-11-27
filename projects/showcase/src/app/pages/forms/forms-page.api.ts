import { ApiRow } from '../../shared';

export const FORMS_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'model<T>',
    description: 'Value of the control (two-way).',
  },
  {
    kind: 'input',
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Combined with the disabled state of a bound form control.',
  },
  {
    kind: 'input',
    name: 'invalid',
    type: 'boolean',
    default: 'false',
    description:
      'Error styling + aria-invalid once touched. Set automatically by [formField], pass it yourself with reactive forms.',
  },
  {
    kind: 'input',
    name: '[(touched)]',
    type: 'model<boolean>',
    default: 'false',
    description: 'Set on blur; reported to the bound form.',
  },
  {
    kind: 'input',
    name: 'required',
    type: 'boolean',
    default: 'false',
    description:
      'Sets aria-required. Set automatically by [formField] from required() in the schema.',
  },
  {
    kind: 'property',
    name: 'ControlValueAccessor',
    type: 'NG_VALUE_ACCESSOR',
    description:
      'Provided by every control. Used by ngModel and reactive forms – and by [formField], which prefers it in Angular 21 and 22 and also sets disabled, invalid, required, touched and name on the inputs above.',
  },
];
