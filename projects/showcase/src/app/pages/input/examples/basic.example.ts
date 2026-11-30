import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-input-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInput],
  template: `
    <input
      fxInput
      placeholder="Name"
      [value]="name()"
      (input)="name.set($any($event.target).value)"
    />
    <span class="text-sm text-fx-fg-muted">Value: {{ name() || '–' }}</span>
  `,
})
export class InputBasicExample {
  protected readonly name = signal('');
}
