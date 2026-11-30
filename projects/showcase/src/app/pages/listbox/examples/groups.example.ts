import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxListbox } from '@flxgde/ui/listbox';

@Component({
  selector: 'sc-listbox-groups-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxListbox],
  template: `
    <fx-listbox class="w-64" [options]="groups" group filter aria-label="Cities by country" />
  `,
})
export class ListboxGroupsExample {
  protected readonly groups = [
    { label: 'Germany', items: ['Berlin', 'Hamburg', 'Munich'] },
    { label: 'France', items: ['Lyon', 'Paris'] },
    { label: 'Italy', items: ['Milan', 'Rome'] },
  ];
}
