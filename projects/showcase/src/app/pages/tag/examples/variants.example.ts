import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxTag } from '@flxgde/ui/tag';

@Component({
  selector: 'sc-tag-variants-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxTag],
  template: `
    @for (v of variants; track v) {
      <div class="flex basis-full flex-wrap gap-2">
        @for (s of severities; track s) {
          <fx-tag [severity]="s" [variant]="v">{{ s }}</fx-tag>
        }
      </div>
    }
    <fx-tag rounded severity="success" value="rounded" />
  `,
})
export class TagVariantsExample {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
  protected readonly variants = ['subtle', 'solid', 'outlined'] as const;
}
