import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxListbox, FxOptionTemplate } from '@flxgde/ui/listbox';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  selector: 'sc-listbox-template-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxListbox, FxOptionTemplate],
  template: `
    <fx-listbox class="w-64" [options]="cities" dataKey="id" aria-label="City with country">
      <ng-template fxOption let-city let-selected="selected">
        <span class="flex-1">{{ city.name }}</span>
        <span class="text-xs text-fx-fg-muted">{{ city.country }}</span>
      </ng-template>
    </fx-listbox>
  `,
})
export class ListboxTemplateExample {
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
}
