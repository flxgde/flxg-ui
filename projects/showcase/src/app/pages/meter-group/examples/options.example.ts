import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMeterGroup, FxMeterItem } from '@flxgde/ui/meter-group';

@Component({
  selector: 'sc-meter-group-options-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMeterGroup],
  template: `
    <div class="flex w-full flex-col gap-6">
      <fx-meter-group [value]="storage" [max]="200" labelPosition="start" />
      <fx-meter-group [value]="storage" labelPosition="none" />
    </div>
  `,
})
export class MeterGroupOptionsExample {
  protected readonly storage: FxMeterItem[] = [
    { label: 'Apps', value: 16 },
    { label: 'Messages', value: 8, severity: 'success' },
    { label: 'Media', value: 24, severity: 'warn' },
    { label: 'System', value: 10, color: '#8b5cf6' },
  ];
}
