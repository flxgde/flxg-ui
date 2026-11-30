import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

interface City {
  id: number;
  name: string;
}

@Component({
  selector: 'sc-multiselect-chips-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMultiSelect],
  template: `
    <fx-multiselect
      class="w-full max-w-80"
      [options]="cities"
      optionLabel="name"
      dataKey="id"
      display="chip"
      placeholder="Select cities"
      [(value)]="chips"
    />
  `,
})
export class MultiselectChipsExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin' },
    { id: 2, name: 'Vienna' },
    { id: 3, name: 'Zurich' },
    { id: 4, name: 'Prague' },
    { id: 5, name: 'Paris' },
    { id: 6, name: 'Rome' },
  ];
  protected readonly chips = signal<City[]>([this.cities[0], this.cities[2]]);
}
