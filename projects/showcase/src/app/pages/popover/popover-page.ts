import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxPopover, FxPopoverTrigger } from '@flxg/ui/popover';
import { SC_DOC } from '../../shared';
import { POPOVER_API, POPOVER_CODE } from './popover-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxCheckbox, FxPopover, FxPopoverTrigger],
  templateUrl: './popover-page.html',
})
export default class PopoverPage {
  protected readonly onlyActive = signal(true);
  protected readonly withArchive = signal(false);
  protected readonly code = POPOVER_CODE;
  protected readonly api = POPOVER_API;
}
