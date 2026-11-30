import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSkeleton } from '@flxgde/ui/skeleton';

@Component({
  selector: 'sc-skeleton-card-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSkeleton],
  template: `
    <div class="flex w-full gap-3">
      <fx-skeleton shape="circle" size="3rem" />
      <div class="flex flex-1 flex-col gap-2">
        <fx-skeleton width="40%" />
        <fx-skeleton />
        <fx-skeleton width="80%" />
      </div>
    </div>
  `,
})
export class SkeletonCardExample {}
