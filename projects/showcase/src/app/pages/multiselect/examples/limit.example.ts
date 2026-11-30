import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

interface City {
  id: number;
  name: string;
}

@Component({
  selector: 'sc-multiselect-limit-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMultiSelect],
  template: `
    <fx-multiselect
      [options]="cities"
      optionLabel="name"
      dataKey="id"
      [selectionLimit]="2"
      placeholder="Pick two"
      [(value)]="limited"
    />
  `,
})
export class MultiselectLimitExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin' },
    { id: 2, name: 'Vienna' },
    { id: 3, name: 'Zurich' },
    { id: 4, name: 'Prague' },
    { id: 5, name: 'Paris' },
    { id: 6, name: 'Rome' },
  ];
  protected readonly limited = signal<City[]>([]);
}
