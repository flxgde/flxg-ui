import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSkeleton } from '@flxgde/ui/skeleton';

@Component({
  selector: 'sc-skeleton-rows-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSkeleton],
  template: `
    <div class="flex w-full flex-col gap-2">
      @for (row of rows; track row) {
        <fx-skeleton height="1.25rem" />
      }
    </div>
  `,
})
export class SkeletonRowsExample {
  protected readonly rows = [1, 2, 3, 4];
}
