import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxInput } from '@flxgde/ui/input';
import { FX_INPLACE } from '@flxgde/ui/inplace';

@Component({
  selector: 'sc-inplace-input-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_INPLACE, FxInput],
  template: `
    <fx-inplace #inplace [(active)]="editing" closable>
      <ng-template fxInplaceDisplay>
        <span class="font-medium">{{ name() }}</span>
      </ng-template>
      <ng-template fxInplaceContent>
        <input
          fxInput
          aria-label="Name"
          [value]="name()"
          (input)="name.set($any($event.target).value)"
          (keydown.enter)="inplace.deactivate()"
        />
      </ng-template>
    </fx-inplace>
    <span class="text-sm text-fx-fg-muted">editing: {{ editing() }}</span>
  `,
})
export class InplaceInputExample {
  protected readonly name = signal('Click to rename');
  protected readonly editing = signal(false);
}
