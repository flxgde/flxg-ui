import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxAvatar } from '@flxg/ui/avatar';
import { FxOverlayBadge } from '@flxg/ui/badge';
import { FxButton } from '@flxg/ui/button';

@Component({
  selector: 'sc-tag-overlay-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxOverlayBadge, FxButton, FxAvatar],
  template: `
    <fx-overlay-badge [value]="3" severity="danger">
      <button fxButton variant="outlined" iconOnly aria-label="Notifications">🔔</button>
    </fx-overlay-badge>
    <fx-overlay-badge severity="success">
      <button fxButton variant="outlined" iconOnly aria-label="Messages">✉</button>
    </fx-overlay-badge>
    <fx-overlay-badge value="99+" size="lg">
      <fx-avatar label="AL" shape="circle" size="lg" />
    </fx-overlay-badge>
  `,
})
export class TagOverlayExample {}
