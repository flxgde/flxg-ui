import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxListbox } from '@flxgde/ui/listbox';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  selector: 'sc-listbox-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxListbox],
  template: `
    <fx-listbox
      class="w-64"
      [options]="cities"
      optionLabel="name"
      dataKey="id"
      multiple
      checkbox
      filter
      [(value)]="selectedCities"
      aria-label="Cities"
    />
    <span class="text-sm text-fx-fg-muted">{{ selectedCities().length }} selected</span>
  `,
})
export class ListboxMultipleExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
  protected readonly selectedCities = signal<City[]>([this.cities[0]]);
}
