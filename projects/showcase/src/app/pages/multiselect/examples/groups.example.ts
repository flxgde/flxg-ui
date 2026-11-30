import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxMultiSelect } from '@flxgde/ui/multiselect';

@Component({
  selector: 'sc-multiselect-groups-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMultiSelect],
  template: `
    <fx-multiselect [options]="groups" group placeholder="Select cities" [(value)]="grouped" />
  `,
})
export class MultiselectGroupsExample {
  protected readonly groups = [
    { label: 'Germany', items: ['Berlin', 'Hamburg', 'Munich'] },
    { label: 'France', items: ['Lyon', 'Paris'] },
    { label: 'Italy', items: ['Milan', 'Rome'] },
  ];
  protected readonly grouped = signal<string[]>([]);
}
