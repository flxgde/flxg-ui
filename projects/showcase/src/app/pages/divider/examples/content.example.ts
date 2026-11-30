import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxDivider } from '@flxgde/ui/divider';

@Component({
  selector: 'sc-divider-content-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDivider],
  template: `
    <div class="w-full">
      <fx-divider>OR</fx-divider>
      <fx-divider align="start">Start</fx-divider>
      <fx-divider align="end" type="dashed">End</fx-divider>
    </div>
  `,
})
export class DividerContentExample {}
