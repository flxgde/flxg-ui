import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Visual tooltip bubble, rendered in an overlay by `fxTooltip`. */
@Component({
  selector: 'fx-tooltip-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    class:
      'block max-w-[var(--fx-tooltip-max-width,16rem)] rounded-fx-sm bg-[var(--fx-tooltip-bg,var(--fx-fg))] px-2 py-1 text-xs leading-snug text-[color:var(--fx-tooltip-fg,var(--fx-bg))] shadow-fx transition-opacity duration-fx-slow ease-fx-out starting:opacity-0 data-leaving:opacity-0',
  },
  template: `{{ text() }}`,
})
export class FxTooltipPanel {
  readonly text = input('');
}
