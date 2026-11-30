import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSelect } from '@flxgde/ui/select';

@Component({
  selector: 'sc-select-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect],
  template: `
    <fx-select [options]="fruits" size="sm" placeholder="Small" />
    <fx-select [options]="fruits" size="lg" placeholder="Large" />
    <fx-select [options]="fruits" loading placeholder="Loading" />
    <fx-select [options]="fruits" disabled placeholder="Disabled" />
    <fx-select [options]="fruits" invalid [touched]="true" placeholder="Invalid" />
    <fx-select class="w-full" [options]="fruits" fluid placeholder="Fluid" />
  `,
})
export class SelectStatesExample {
  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
}
