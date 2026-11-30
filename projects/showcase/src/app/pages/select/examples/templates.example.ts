import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxOptionTemplate } from '@flxgde/ui/listbox';
import { FxSelect, FxSelectedTemplate } from '@flxgde/ui/select';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  selector: 'sc-select-templates-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect, FxSelectedTemplate, FxOptionTemplate],
  template: `
    <fx-select [options]="cities" dataKey="id" checkmark placeholder="Select a city">
      <ng-template fxSelected let-city>
        <span class="font-medium">{{ city.name }}</span>
        <span class="text-fx-fg-muted"> · {{ city.country }}</span>
      </ng-template>
      <ng-template fxOption let-city>
        <span class="flex-1">{{ city.name }}</span>
        <span class="text-xs text-fx-fg-muted">{{ city.country }}</span>
      </ng-template>
    </fx-select>
  `,
})
export class SelectTemplatesExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
}
