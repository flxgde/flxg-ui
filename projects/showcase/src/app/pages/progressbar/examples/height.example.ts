import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxProgressbar } from '@flxgde/ui/progressbar';

@Component({
  selector: 'sc-progressbar-height-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxProgressbar],
  template: `
    <fx-progressbar
      class="w-full [--fx-progressbar-height:1.75rem]"
      [value]="75"
      aria-label="Profile completion"
    />
  `,
})
export class ProgressbarHeightExample {}
