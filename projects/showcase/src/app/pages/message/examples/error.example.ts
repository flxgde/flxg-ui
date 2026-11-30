import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxInput } from '@flxgde/ui/input';
import { FxMessage } from '@flxgde/ui/message';

@Component({
  selector: 'sc-message-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMessage, FxInput, FormsModule],
  template: `
    <div class="flex flex-col gap-1">
      <input
        fxInput
        name="name"
        placeholder="Name"
        required
        [ngModel]="name()"
        (ngModelChange)="name.set($event)"
        #model="ngModel"
      />
      @if (model.invalid && model.touched) {
        <fx-message severity="danger" variant="simple" size="sm">Name is required</fx-message>
      }
    </div>
  `,
})
export class MessageErrorExample {
  protected readonly name = signal('');
}
