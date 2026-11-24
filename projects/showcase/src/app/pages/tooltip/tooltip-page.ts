import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import { FxToggle } from '@flxg/ui/toggle';
import { FxTooltip } from '@flxg/ui/tooltip';
import { SC_DOC } from '../../shared';
import { TOOLTIP_API, TOOLTIP_CODE } from './tooltip-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxButton, FxInput, FxToggle, FxTooltip],
  templateUrl: './tooltip-page.html',
})
export default class TooltipPage {
  protected readonly positions = ['top', 'right', 'bottom', 'left'] as const;
  protected readonly enabled = signal(true);
  protected readonly code = TOOLTIP_CODE;
  protected readonly api = TOOLTIP_API;
}
