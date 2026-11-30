import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-input-fluid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInput],
  template: `
    <div class="flex w-full flex-col gap-3">
      <textarea fxInput fluid rows="3" placeholder="Description"></textarea>
      <select fxInput fluid>
        <option>Option A</option>
        <option>Option B</option>
      </select>
    </div>
  `,
})
export class InputFluidExample {}
