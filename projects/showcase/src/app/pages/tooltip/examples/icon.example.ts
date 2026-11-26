import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import { FxTooltip } from '@flxg/ui/tooltip';

@Component({
  selector: 'sc-tooltip-icon-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxInput, FxTooltip],
  template: `
    <input fxInput placeholder="IBAN" fxTooltip="Enter without spaces" tooltipPosition="right" />
    <button fxButton iconOnly variant="text" aria-label="Delete" fxTooltip="Delete entry">✕</button>
  `,
})
export class TooltipIconExample {}
