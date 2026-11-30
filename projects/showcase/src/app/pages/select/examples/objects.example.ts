import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelect } from '@flxgde/ui/select';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  selector: 'sc-select-objects-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  template: `
    <fx-select
      [options]="cities"
      optionLabel="name"
      optionValue="id"
      optionDisabled="off"
      showClear
      placeholder="Select a city"
      [(value)]="cityId"
    />
    <span class="text-sm text-fx-fg-muted">Value: {{ cityId() ?? 'none' }}</span>
  `,
})
export class SelectObjectsExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
  protected readonly cityId = signal<number | null>(2);
}
