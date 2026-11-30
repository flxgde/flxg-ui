import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxListbox } from '@flxgde/ui/listbox';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  selector: 'sc-listbox-objects-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxListbox],
  template: `
    <fx-listbox
      class="w-64"
      [options]="cities"
      optionLabel="name"
      optionDisabled="off"
      dataKey="id"
      [(value)]="city"
      aria-label="City"
    />
    <span class="text-sm text-fx-fg-muted">Value: {{ city()?.name ?? 'none' }}</span>
  `,
})
export class ListboxObjectsExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
  protected readonly city = signal<City | null>(null);
}
