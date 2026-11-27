import { ApiRow } from '../../shared';

export const RADIO_GROUP_API: ApiRow[] = [
  {
    kind: 'input',
    name: '[(value)]',
    type: 'T | null',
    default: 'null',
    description: 'Selected value. Alternatively ngModel / formControl.',
  },
  {
    kind: 'input',
    name: 'orientation',
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: 'Layout direction.',
  },
  {
    kind: 'input',
    name: 'compareWith',
    type: '(a, b) => boolean',
    default: 'Object.is',
    description: 'Equality check, e.g. for objects.',
  },
  {
    kind: 'input',
    name: 'name',
    type: 'string',
    default: 'auto',
    description: 'Name of the native radios.',
  },
  {
    kind: 'input',
    name: 'disabled / invalid',
    type: 'boolean',
    default: 'false',
    description: 'Applies to all radios.',
  },
];

export const RADIO_API: ApiRow[] = [
  { kind: 'input', name: 'value', type: 'T', description: 'Required. Value of this option.' },
  {
    kind: 'input',
    name: 'disabled',
    type: 'boolean',
    default: 'false',
    description: 'Disable a single option.',
  },
  { kind: 'css', name: '--fx-radio-size', type: 'CSS', default: '1.125rem', description: 'Size.' },
];
