import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxTooltip } from '@flxg/ui/tooltip';

@Component({
  selector: 'sc-tooltip-css-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxTooltip],
  template: `
    <button
      fxButton
      variant="outlined"
      severity="danger"
      fxTooltip="Careful!"
      style="--fx-tooltip-bg: var(--fx-danger); --fx-tooltip-fg: var(--fx-danger-contrast)"
    >
      Dangerous
    </button>
  `,
})
export class TooltipCssExample {}
