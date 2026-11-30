import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSpinner } from '@flxgde/ui/spinner';

@Component({
  selector: 'sc-spinner-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSpinner],
  template: `
    <fx-spinner />
    <fx-spinner size="1.5rem" class="text-fx-primary" />
    <fx-spinner size="2.5rem" style="--fx-spinner-color: var(--fx-success)" />
    <span class="inline-flex items-center gap-2 text-sm text-fx-fg-muted"
      ><fx-spinner /> Loading data…</span
    >
  `,
})
export class SpinnerSizesExample {}
