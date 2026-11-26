import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxTooltip } from '@flxg/ui/tooltip';

@Component({
  selector: 'sc-tooltip-positions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxTooltip],
  template: `
    @for (p of positions; track p) {
      <button fxButton variant="outlined" [fxTooltip]="'Tooltip ' + p" [tooltipPosition]="p">
        {{ p }}
      </button>
    }
  `,
})
export class TooltipPositionsExample {
  protected readonly positions = ['top', 'right', 'bottom', 'left'] as const;
}
