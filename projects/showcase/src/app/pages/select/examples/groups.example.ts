import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelect } from '@flxgde/ui/select';

@Component({
  selector: 'sc-select-groups-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  template: `
    <fx-select [options]="groups" group filter placeholder="Select a city" [(value)]="group" />
  `,
})
export class SelectGroupsExample {
  protected readonly groups = [
    { label: 'Germany', items: ['Berlin', 'Hamburg', 'Munich'] },
    { label: 'France', items: ['Lyon', 'Paris'] },
    { label: 'Italy', items: ['Milan', 'Rome'] },
  ];
  protected readonly group = signal<string | null>(null);
}
