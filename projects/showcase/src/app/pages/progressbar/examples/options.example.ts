import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxProgressbar } from '@flxgde/ui/progressbar';

@Component({
  selector: 'sc-progressbar-options-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxProgressbar],
  template: `
    <div class="flex w-full flex-col gap-4">
      <fx-progressbar [value]="60" [showValue]="false" aria-label="Storage used" />
      <fx-progressbar [value]="70" unit="% of files" color="var(--fx-success)" aria-label="Files" />
    </div>
  `,
})
export class ProgressbarOptionsExample {}
