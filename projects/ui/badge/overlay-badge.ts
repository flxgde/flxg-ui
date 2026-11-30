import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FxSeverity, FxSize } from '@flxgde/ui';
import { FxBadge } from './badge';

/**
 * Puts a badge on the top right corner of the projected element. Without a value the badge is a
 * dot.
 *
 * ```html
 * <fx-overlay-badge [value]="unread()" severity="danger">
 *   <button fxButton iconOnly aria-label="Notifications">…</button>
 * </fx-overlay-badge>
 * ```
 */
@Component({
  selector: 'fx-overlay-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxBadge],
  host: { class: 'relative inline-flex' },
  template: `
    <ng-content />
    <fx-badge
      class="absolute end-0 top-0 translate-x-1/2 -translate-y-1/2 rtl:-translate-x-1/2"
      [value]="value()"
      [severity]="severity()"
      [size]="size()"
    />
  `,
})
export class FxOverlayBadge {
  readonly value = input<string | number | null>();
  readonly severity = input<FxSeverity>('primary');
  readonly size = input<FxSize>('md');
}
