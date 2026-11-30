import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FX_INPLACE } from '@flxgde/ui/inplace';

@Component({
  selector: 'sc-inplace-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_INPLACE],
  template: `
    <fx-inplace disabled>
      <ng-template fxInplaceDisplay>Locked</ng-template>
      <ng-template fxInplaceContent>Never shown.</ng-template>
    </fx-inplace>
  `,
})
export class InplaceDisabledExample {}
