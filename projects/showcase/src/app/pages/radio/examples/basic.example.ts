import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxRadio, FxRadioGroup } from '@flxgde/ui/radio';

@Component({
  selector: 'sc-radio-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxRadioGroup, FxRadio],
  template: `
    <fx-radio-group [(value)]="color" aria-label="Color">
      <fx-radio value="red">Red</fx-radio>
      <fx-radio value="green">Green</fx-radio>
      <fx-radio value="blue">Blue</fx-radio>
      <fx-radio value="none" disabled>None</fx-radio>
    </fx-radio-group>
    <span class="text-sm text-fx-fg-muted">value: {{ color() }}</span>
  `,
})
export class RadioBasicExample {
  protected readonly color = signal<string | null>('green');
}
