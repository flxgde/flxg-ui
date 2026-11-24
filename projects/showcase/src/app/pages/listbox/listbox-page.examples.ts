import { ApiRow, OPTION_API, ScCode } from '../../shared';

export const LISTBOX_CODE = {
  basic: {
    html: `<fx-listbox [options]="fruits" [(value)]="fruit" aria-label="Fruit" />`,
    ts: `protected readonly fruits = ['Apple', 'Banana', 'Cherry'];
protected readonly fruit = signal<string | null>('Banana');`,
  },
  objects: {
    html: `<fx-listbox
  [options]="cities"
  optionLabel="name"
  optionDisabled="off"
  dataKey="id"
  [(value)]="city"
/>`,
    ts: `interface City { id: number; name: string; off?: boolean }

protected readonly cities: City[] = [
  { id: 1, name: 'Berlin' },
  { id: 4, name: 'Prague', off: true },
];
protected readonly city = signal<City | null>(null);`,
  },
  multiple: {
    html: `<fx-listbox
  [options]="cities"
  optionLabel="name"
  dataKey="id"
  multiple
  checkbox
  filter
  [(value)]="selectedCities"
/>`,
    ts: `protected readonly selectedCities = signal<City[]>([]);`,
  },
  template: {
    html: `<fx-listbox [options]="cities" dataKey="id">
  <ng-template fxOption let-city let-selected="selected">
    <span class="flex-1">{{ city.name }}</span>
    <span class="text-xs">{{ city.country }}</span>
  </ng-template>
</fx-listbox>`,
  },
  groups: {
    html: `<fx-listbox [options]="groups" group filter />`,
    ts: `// optionGroupLabel (default 'label'), optionGroupChildren (default 'items')
protected readonly groups = [
  { label: 'Germany', items: ['Berlin', 'Hamburg'] },
  { label: 'France', items: ['Lyon', 'Paris'] },
];`,
  },
  virtual: {
    html: `<fx-listbox [options]="many" virtualScroll [virtualScrollItemSize]="36" [(value)]="value" />`,
    ts: `protected readonly many = Array.from({ length: 10000 }, (_, i) => \`Item \${i + 1}\`);`,
  },
} satisfies Record<string, ScCode>;

export const LISTBOX_API: ApiRow[] = [
  {
    name: '[(value)]',
    type: 'unknown',
    description: 'Single: the option value or `null`. Multiple: an array.',
  },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Array value.' },
  {
    name: 'checkbox',
    type: 'boolean',
    default: 'false',
    description: 'Checkboxes with `multiple`.',
  },
  ...OPTION_API,
  {
    name: '--fx-listbox-max-height',
    type: 'CSS',
    default: '15rem',
    description: 'Height at which the list scrolls.',
  },
];
