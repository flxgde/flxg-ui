import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxProgressbar } from '@flxgde/ui/progressbar';

@Component({
  selector: 'sc-progressbar-indeterminate-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxProgressbar],
  template: ` <fx-progressbar class="w-full" mode="indeterminate" aria-label="Loading data" /> `,
})
export class ProgressbarIndeterminateExample {}
