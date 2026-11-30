import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSelectButton } from '@flxgde/ui/select-button';

@Component({
  selector: 'sc-select-button-single-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelectButton],
  template: `
    <fx-select-button [options]="ranges" [(value)]="range" aria-label="Range" />
    <span class="text-sm text-fx-fg-muted">Value: {{ range() ?? 'none' }}</span>
  `,
})
export class SelectButtonSingleExample {
  protected readonly ranges = ['Day', 'Week', 'Month'];
  protected readonly range = signal<string | null>('Week');
}
