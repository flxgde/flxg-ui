import { ApiRow } from './api-row';

/** Options handling shared by Listbox, Select and MultiSelect. */
export const OPTION_API: ApiRow[] = [
  {
    name: 'options',
    type: 'unknown[]',
    default: '[]',
    description: 'Strings, numbers or objects.',
  },
  {
    name: 'optionLabel',
    type: 'string | (o) => string',
    description:
      'Key (dot paths like "address.city" work) or function. Without it objects use `label`, primitives `String(option)`.',
  },
  {
    name: 'optionValue',
    type: 'string | (o) => unknown',
    description:
      'Key or function. Without optionValue and optionLabel an object with a `value` property yields it (PrimeNG SelectItem), otherwise the option itself.',
  },
  {
    name: 'optionDisabled',
    type: 'string | (o) => boolean',
    default: 'disabled',
    description: 'Key or function.',
  },
  {
    name: 'dataKey',
    type: 'string',
    description: 'Identifying property. Without it values are compared deeply (like PrimeNG).',
  },
  { name: 'group', type: 'boolean', default: 'false', description: '`options` are groups.' },
  { name: 'optionGroupLabel', type: 'string', default: "'label'", description: 'Group label key.' },
  {
    name: 'optionGroupChildren',
    type: 'string',
    default: "'items'",
    description:
      'Key of the options of a group. Groups are flat with virtual scroll (no role="group").',
  },
  {
    name: 'filter',
    type: 'boolean',
    default: 'false',
    description: 'Filter input above the list.',
  },
  {
    name: 'filterBy',
    type: 'string',
    description: 'Comma separated option keys, default: the label. Contains, case-insensitive.',
  },
  { name: 'filterPlaceholder', type: 'string', description: 'Placeholder of the filter input.' },
  {
    name: 'emptyMessage / emptyFilterMessage',
    type: 'string',
    description:
      'Texts for no options / no filter match. Defaults: `labels.noOptions`, `labels.noResults`.',
  },
  {
    name: 'virtualScroll',
    type: 'boolean',
    default: 'false',
    description: 'Renders only the visible rows (fixed row height).',
  },
  {
    name: 'virtualScrollItemSize',
    type: 'number',
    default: '36',
    description: 'Row height in px for virtual scroll.',
  },
  {
    name: 'ng-template[fxOption]',
    type: 'template',
    description: 'Option content, context: `$implicit` = option, `selected`.',
  },
  {
    name: 'ng-template[fxOptionGroup]',
    type: 'template',
    description: 'Group header content, context: `$implicit` = group.',
  },
];
