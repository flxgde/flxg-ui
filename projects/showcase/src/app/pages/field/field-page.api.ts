import { ApiRow } from '../../shared';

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
