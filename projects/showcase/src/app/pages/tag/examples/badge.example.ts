import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxBadge } from '@flxgde/ui/badge';

@Component({
  selector: 'sc-tag-badge-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxBadge],
  template: `
    @for (s of severities; track s) {
      <fx-badge [severity]="s" [value]="$index + 1" />
    }
    <fx-badge size="sm" value="sm" />
    <fx-badge size="lg" value="99+" severity="danger" />
    <span class="inline-flex items-center gap-2 text-sm"
      >Online <fx-badge severity="success"
    /></span>
  `,
})
export class TagBadgeExample {
  protected readonly severities = [
    'primary',
    'secondary',
    'success',
    'info',
    'warn',
    'danger',
  ] as const;
}
