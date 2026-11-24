import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSkeleton } from '@flxg/ui/skeleton';
import { SC_DOC } from '../../shared';
import { SKELETON_API, SKELETON_CODE } from './skeleton-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxSkeleton],
  templateUrl: './skeleton-page.html',
})
export default class SkeletonPage {
  protected readonly rows = [1, 2, 3, 4];

  protected readonly code = SKELETON_CODE;
  protected readonly api = SKELETON_API;
}
