import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxCheckbox } from '@flxgde/ui/checkbox';

@Component({
  selector: 'sc-checkbox-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox],
  template: `
    <fx-checkbox [(value)]="accepted">Accept terms</fx-checkbox>
    <span class="text-sm text-fx-fg-muted">value: {{ accepted() }}</span>
  `,
})
export class CheckboxBasicExample {
  protected readonly accepted = signal(false);
}
