import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TOOLTIP_API } from './tooltip-page.api';
import { TooltipPositionsExample } from './examples/positions.example';
import { TooltipIconExample } from './examples/icon.example';
import { TooltipOptionsExample } from './examples/options.example';
import { TooltipCssExample } from './examples/css.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TooltipPositionsExample,
    TooltipIconExample,
    TooltipOptionsExample,
    TooltipCssExample,
  ],
  templateUrl: './tooltip-page.html',
})
export default class TooltipPage {
  protected readonly api = TOOLTIP_API;
}
