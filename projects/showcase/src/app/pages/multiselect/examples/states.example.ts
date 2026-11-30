import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxFloatLabel } from '@flxgde/ui/field';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

interface City {
  id: number;
  name: string;
}

@Component({
  selector: 'sc-multiselect-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMultiSelect, FxFloatLabel],
  template: `
    <fx-multiselect
      [options]="cities"
      optionLabel="name"
      invalid
      [touched]="true"
      placeholder="Invalid"
    />
    <fx-multiselect [options]="cities" optionLabel="name" disabled placeholder="Disabled" />
    <fx-float-label variant="on">
      <fx-multiselect
        inputId="float-cities"
        aria-labelledby="float-cities-label"
        [options]="cities"
        optionLabel="name"
        dataKey="id"
        [(value)]="floating"
      />
      <label id="float-cities-label" for="float-cities">Cities</label>
    </fx-float-label>
  `,
})
export class MultiselectStatesExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin' },
    { id: 2, name: 'Vienna' },
    { id: 3, name: 'Zurich' },
    { id: 4, name: 'Prague' },
    { id: 5, name: 'Paris' },
    { id: 6, name: 'Rome' },
  ];
  protected readonly floating = signal<City[]>([]);
}
