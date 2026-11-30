import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelect } from '@flxgde/ui/select';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  selector: 'sc-select-filter-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  template: `
    <fx-select
      [options]="cities"
      optionLabel="name"
      dataKey="id"
      filter
      filterBy="name,country"
      filterPlaceholder="Name or country"
      placeholder="Search a city"
      [(value)]="city"
    />
  `,
})
export class SelectFilterExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
  protected readonly city = signal<City | null>(null);
}
