import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxFloatLabel } from '@flxg/ui/field';
import { FxSelect } from '@flxg/ui/select';

@Component({
  selector: 'sc-select-float-label-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelect, FxFloatLabel],
  template: `
    <fx-float-label variant="on">
      <fx-select inputId="float-city" [options]="fruits" [(value)]="floating" />
      <label for="float-city">Fruit</label>
    </fx-float-label>
    <fx-float-label variant="in">
      <fx-select inputId="float-city-in" [options]="fruits" [(value)]="floating" />
      <label for="float-city-in">Fruit</label>
    </fx-float-label>
  `,
})
export class SelectFloatLabelExample {
  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
  protected readonly floating = signal<string | null>(null);
}
