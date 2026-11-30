import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_INPLACE } from '@flxgde/ui/inplace';

@Component({
  selector: 'sc-inplace-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_INPLACE],
  template: `
    <fx-inplace closable>
      <ng-template fxInplaceDisplay>View details</ng-template>
      <ng-template fxInplaceContent>
        <p class="m-0 text-sm">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Use the close button or Escape to
          go back.
        </p>
      </ng-template>
    </fx-inplace>
  `,
})
export class InplaceBasicExample {}
