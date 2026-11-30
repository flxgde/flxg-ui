import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMeterGroup, FxMeterItem } from '@flxgde/ui/meter-group';

@Component({
  selector: 'sc-meter-group-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxMeterGroup],
  template: ` <fx-meter-group class="w-full" [value]="storage" /> `,
})
export class MeterGroupBasicExample {
  protected readonly storage: FxMeterItem[] = [
    { label: 'Apps', value: 16 },
    { label: 'Messages', value: 8, severity: 'success' },
    { label: 'Media', value: 24, severity: 'warn' },
    { label: 'System', value: 10, color: '#8b5cf6' },
  ];
}
