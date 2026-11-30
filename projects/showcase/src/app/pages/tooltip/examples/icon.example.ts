import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxInput } from '@flxgde/ui/input';
import { FxTooltip } from '@flxgde/ui/tooltip';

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
