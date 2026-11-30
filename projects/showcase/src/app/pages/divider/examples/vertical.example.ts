import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxDivider } from '@flxgde/ui/divider';

@Component({
  selector: 'sc-divider-vertical-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDivider],
  template: `
    <div class="flex h-12 items-center">
      <span>Left</span>
      <fx-divider layout="vertical" />
      <span>Right</span>
    </div>
  `,
})
export class DividerVerticalExample {}
