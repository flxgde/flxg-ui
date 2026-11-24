import { ApiRow, OPTION_API, ScCode } from '../../shared';

export const SELECT_CODE = {
  basic: {
    html: `<fx-select [options]="fruits" placeholder="Select a fruit" [(value)]="fruit" />`,
    ts: `protected readonly fruits = ['Apple', 'Banana', 'Cherry'];
protected readonly fruit = signal<string | null>(null);`,
  },
  objects: {
    html: `<fx-select
  [options]="cities"
  optionLabel="name"
  optionValue="id"
  optionDisabled="off"
  showClear
  placeholder="Select a city"
  [(value)]="cityId"
/>`,
    ts: `protected readonly cities = [
  { id: 1, name: 'Berlin' },
  { id: 4, name: 'Prague', off: true },
];
protected readonly cityId = signal<number | null>(null);`,
  },
  filter: {
    html: `<fx-select
  [options]="cities"
  optionLabel="name"
  dataKey="id"
  filter
  filterBy="name,country"
  [(value)]="city"
/>`,
  },
  groups: {
    html: `<fx-select [options]="groups" group filter [(value)]="city" />`,
    ts: `// optionGroupLabel (default 'label'), optionGroupChildren (default 'items')
protected readonly groups = [
  { label: 'Germany', items: ['Berlin', 'Hamburg'] },
  { label: 'France', items: ['Lyon', 'Paris'] },
];`,
  },
  templates: {
    html: `<fx-select [options]="cities" dataKey="id" checkmark>
  <ng-template fxSelected let-city>{{ city.name }} · {{ city.country }}</ng-template>
  <ng-template fxOption let-city>
    <span class="flex-1">{{ city.name }}</span>
    <span class="text-xs">{{ city.country }}</span>
  </ng-template>
</fx-select>`,
  },
  virtual: {
    html: `<fx-select [options]="many" virtualScroll filter [(value)]="item" />`,
  },
  states: {
    html: `<fx-select [options]="fruits" size="sm" />
<fx-select [options]="fruits" loading />
<fx-select [options]="fruits" disabled />
<fx-select [options]="fruits" invalid [touched]="true" />
<fx-select [options]="fruits" fluid />`,
  },
  float: {
    html: `<fx-float-label variant="on">
  <fx-select inputId="fruit" [options]="fruits" [(value)]="fruit" />
  <label for="fruit">Fruit</label>
</fx-float-label>`,
  },
} satisfies Record<string, ScCode>;

export const SELECT_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown',
    description: 'The selected option value, `null` when nothing is selected.',
  },
  { name: 'placeholder', type: 'string', description: 'Shown while nothing is selected.' },
  ...OPTION_API,
  {
    name: 'showClear',
    type: 'boolean',
    default: 'false',
    description: 'Clear button that sets the value to `null`.',
  },
  {
    name: 'loading',
    type: 'boolean',
    default: 'false',
    description: 'Spinner instead of the chevron.',
  },
  {
    name: 'checkmark',
    type: 'boolean',
    default: 'false',
    description: 'Check icon on the selected option.',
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
    name: 'ng-template[fxSelected]',
    type: 'template',
    description: 'Trigger content for the selected option, context: `$implicit` = option.',
  },
  {
    name: '--fx-option-list-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the popup list scrolls.',
  },
];
