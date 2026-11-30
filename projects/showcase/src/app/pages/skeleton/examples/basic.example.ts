import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSkeleton } from '@flxgde/ui/skeleton';

@Component({
  selector: 'sc-skeleton-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSkeleton],
  template: `
    <div class="flex w-full flex-col gap-3">
      <fx-skeleton />
      <fx-skeleton width="60%" />
      <div class="flex items-center gap-3">
        <fx-skeleton shape="circle" size="3rem" />
        <fx-skeleton width="8rem" height="2rem" borderRadius="9999px" />
        <fx-skeleton size="3rem" animation="none" />
      </div>
    </div>
  `,
})
export class SkeletonBasicExample {}
