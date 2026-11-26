import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TAG_API, TAG_BADGE_API, TAG_OVERLAY_API } from './tag-page.api';
import { TagBadgeExample } from './examples/badge.example';
import { TagOverlayExample } from './examples/overlay.example';
import { TagVariantsExample } from './examples/variants.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, TagVariantsExample, TagBadgeExample, TagOverlayExample],
  templateUrl: './tag-page.html',
})
export default class TagPage {
  protected readonly tagApi = TAG_API;
  protected readonly badgeApi = TAG_BADGE_API;
  protected readonly overlayApi = TAG_OVERLAY_API;
}
