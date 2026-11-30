import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

interface City {
  id: number;
  name: string;
}

@Component({
  selector: 'sc-multiselect-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMultiSelect],
  template: `
    <fx-multiselect
      [options]="cities"
      optionLabel="name"
      dataKey="id"
      placeholder="Select cities"
      [(value)]="basic"
    />
    <span class="text-sm text-fx-fg-muted">{{ basic().length }} selected</span>
  `,
})
export class MultiselectBasicExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin' },
    { id: 2, name: 'Vienna' },
    { id: 3, name: 'Zurich' },
    { id: 4, name: 'Prague' },
    { id: 5, name: 'Paris' },
    { id: 6, name: 'Rome' },
  ];
  protected readonly basic = signal<City[]>([]);
}
