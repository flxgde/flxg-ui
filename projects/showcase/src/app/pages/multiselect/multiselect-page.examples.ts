import { ApiRow, OPTION_API, ScCode } from '../../shared';

export const MULTISELECT_CODE = {
  basic: {
    html: `<fx-multiselect
  [options]="cities"
  optionLabel="name"
  dataKey="id"
  placeholder="Select cities"
  [(value)]="selected"
/>`,
    ts: `interface City { id: number; name: string }

protected readonly cities: City[] = [{ id: 1, name: 'Berlin' }, { id: 2, name: 'Vienna' }];
protected readonly selected = signal<City[]>([]);`,
  },
  chips: {
    html: `<fx-multiselect [options]="cities" optionLabel="name" dataKey="id" display="chip" [(value)]="selected" />`,
  },
  groups: {
    html: `<fx-multiselect [options]="groups" group [(value)]="selected" />`,
    ts: `protected readonly groups = [
  { label: 'Germany', items: ['Berlin', 'Hamburg'] },
  { label: 'France', items: ['Lyon', 'Paris'] },
];
protected readonly selected = signal<string[]>([]);`,
  },
  filter: {
    html: `<fx-multiselect [options]="cities" optionLabel="name" dataKey="id" filter [(value)]="selected" />`,
  },
  limit: {
    html: `<fx-multiselect [options]="cities" optionLabel="name" [selectionLimit]="2" [(value)]="selected" />`,
  },
  summary: {
    html: `<fx-multiselect
  [options]="cities"
  optionLabel="name"
  [maxSelectedLabels]="2"
  selectedItemsLabel="{0} cities"
  [(value)]="selected"
/>`,
  },
  virtual: {
    html: `<fx-multiselect [options]="items" virtualScroll filter [(value)]="selected" />`,
    ts: `protected readonly items = Array.from({ length: 10000 }, (_, i) => \`Item \${i + 1}\`);
protected readonly selected = signal<string[]>([]);`,
  },
  states: {
    html: `<fx-multiselect [options]="cities" optionLabel="name" invalid [touched]="true" />
<fx-multiselect [options]="cities" optionLabel="name" disabled />
<fx-float-label variant="on">
  <fx-multiselect inputId="cities" [options]="cities" optionLabel="name" [(value)]="selected" />
  <label for="cities">Cities</label>
</fx-float-label>`,
  },
} satisfies Record<string, ScCode>;

export const MULTISELECT_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown[]',
    description: 'The selected option values in the order of the options; `null` becomes `[]`.',
  },
  { name: 'placeholder', type: 'string', description: 'Shown while nothing is selected.' },
  ...OPTION_API,
  {
    name: 'display',
    type: "'comma' | 'chip'",
    default: "'comma'",
    description: 'Comma separated text or removable chips.',
  },
  {
    name: 'maxSelectedLabels',
    type: 'number',
    default: '3',
    description: 'More selected options are summarized by `selectedItemsLabel`.',
  },
  {
    name: 'selectedItemsLabel',
    type: 'string',
    default: 'labels.itemsSelected',
    description: '`{0}` is replaced by the number of selected options.',
  },
  {
    name: 'showToggleAll',
    type: 'boolean',
    default: 'true',
    description: 'Header checkbox for the filtered, enabled options (hidden with selectionLimit).',
  },
  {
    name: 'selectionLimit',
    type: 'number',
    description: 'Maximum number of selected options; the others become disabled.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Spinner instead of the chevron.',
  },
  {
    name: 'size',
    type: "'sm' | 'md' | 'lg'",
    default: 'config',
    description: 'Same heights as fxInput.',
  },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'Full width.' },
  {
    name: 'inputId',
    type: 'string',
    default: 'generated',
    description: 'Id of the trigger, for `<label for>`.',
  },
  {
    name: '--fx-option-list-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the popup list scrolls.',
  },
];
