import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxPopover, FxPopoverTrigger } from '@flxg/ui/popover';

@Component({
  selector: 'sc-popover-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxPopover, FxPopoverTrigger],
  template: `
    <button fxButton variant="outlined" [fxPopoverTrigger]="info">What is this?</button>
    <fx-popover #info aria-label="Explanation">
      <p class="m-0 max-w-64 text-sm">
        Popovers show additional information without leaving the page.
      </p>
    </fx-popover>
  `,
})
export class PopoverBasicExample {}
