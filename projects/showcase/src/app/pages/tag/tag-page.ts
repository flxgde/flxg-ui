import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxAvatar } from '@flxg/ui/avatar';
import { FxBadge, FxOverlayBadge } from '@flxg/ui/badge';
import { FxButton } from '@flxg/ui/button';
import { FxTag } from '@flxg/ui/tag';
import { SC_DOC } from '../../shared';
import { TAG_CODE, TAG_API, TAG_BADGE_API, TAG_OVERLAY_API } from './tag-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxTag, FxBadge, FxOverlayBadge, FxButton, FxAvatar],
  templateUrl: './tag-page.html',
})
export default class TagPage {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
  protected readonly variants = ['subtle', 'solid', 'outlined'] as const;

  protected readonly code = TAG_CODE;

  protected readonly tagApi = TAG_API;
  protected readonly badgeApi = TAG_BADGE_API;
  protected readonly overlayApi = TAG_OVERLAY_API;
}
