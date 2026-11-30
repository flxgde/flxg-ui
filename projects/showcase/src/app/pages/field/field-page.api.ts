import { ApiRow } from '../../shared';

export const FIELD_API: ApiRow[] = [
  {
    kind: 'template',
    name: 'fx-icon-field',
    type: 'Component',
    description: 'Wraps `fxInput` + `fx-input-icon`.',
  },
  {
    kind: 'input',
    name: 'fluid',
    type: 'boolean',
    default: 'false',
    description: 'IconField: full width.',
  },
  {
    kind: 'input',
    name: 'fx-input-icon [position]',
    type: "'start' | 'end'",
    default: "'start'",
    description: 'Side of the icon; the input gets room for it automatically.',
  },
  {
    kind: 'template',
    name: 'fx-input-group / fx-input-group-addon',
    type: 'Component',
    description: 'Joins inputs, buttons and addon cells into one control.',
  },
  {
    kind: 'input',
    name: 'fx-float-label [variant]',
    type: "'over' | 'in' | 'on'",
    default: "'over'",
    description:
      'Needs `fxInput` or an @flxgde/ui form control inside and a `<label for>`. Works with inputs, selects and textareas.',
  },
  {
    kind: 'template',
    name: 'fx-ifta-label',
    type: 'Component',
    description: 'Label always in the top left corner inside the field.',
  },
];
