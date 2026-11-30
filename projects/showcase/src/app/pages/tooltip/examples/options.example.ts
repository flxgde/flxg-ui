import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxToggle } from '@flxgde/ui/toggle';
import { FxTooltip } from '@flxgde/ui/tooltip';

@Component({
  selector: 'sc-tooltip-options-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxToggle, FxTooltip],
  template: `
    <button fxButton variant="outlined" fxTooltip="Right away" tooltipShowDelay="0">
      No delay
    </button>
    <button fxButton variant="outlined" fxTooltip="After one second" tooltipShowDelay="1000">
      1 s delay
    </button>
    <button
      fxButton
      variant="outlined"
      fxTooltip="Only when enabled"
      [tooltipDisabled]="!enabled()"
    >
      Conditional
    </button>
    <fx-toggle [(value)]="enabled">Tooltip enabled</fx-toggle>
  `,
})
export class TooltipOptionsExample {
  protected readonly enabled = signal(true);
}
