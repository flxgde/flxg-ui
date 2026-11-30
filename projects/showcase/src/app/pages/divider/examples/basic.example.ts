import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxDivider } from '@flxgde/ui/divider';

@Component({
  selector: 'sc-divider-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDivider],
  template: `
    <div class="w-full">
      <fx-divider />
      <fx-divider type="dashed" />
      <fx-divider type="dotted" />
    </div>
  `,
})
export class DividerBasicExample {}
