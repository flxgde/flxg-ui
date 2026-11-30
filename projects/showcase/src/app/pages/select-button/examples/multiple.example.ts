import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxOptionTemplate } from '@flxgde/ui/listbox';
import { FxSelectButton } from '@flxgde/ui/select-button';

@Component({
  selector: 'sc-select-button-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSelectButton, FxOptionTemplate],
  template: `
    <fx-select-button [options]="weekdays" multiple size="sm" [(value)]="days" aria-label="Days" />
    <fx-select-button [options]="ranges" size="lg" aria-label="Large">
      <ng-template fxOption let-label let-selected="selected">
        {{ selected ? '✓ ' : '' }}{{ label }}
      </ng-template>
    </fx-select-button>
  `,
})
export class SelectButtonMultipleExample {
  protected readonly ranges = ['Day', 'Week', 'Month'];
  protected readonly weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  protected readonly days = signal<string[]>(['Mon']);
}
