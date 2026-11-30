import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelectButton } from '@flxgde/ui/select-button';

@Component({
  selector: 'sc-select-button-objects-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelectButton],
  template: `
    <fx-select-button
      [options]="views"
      optionLabel="name"
      optionValue="id"
      optionDisabled="off"
      [allowEmpty]="false"
      [(value)]="view"
      aria-label="View"
    />
  `,
})
export class SelectButtonObjectsExample {
  protected readonly views = [
    { id: 'list', name: 'List' },
    { id: 'grid', name: 'Grid' },
    { id: 'map', name: 'Map', off: true },
  ];
  protected readonly view = signal<string | null>('list');
}
