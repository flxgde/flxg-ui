import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxMeterGroup, FxMeterItem } from '@flxg/ui/meter-group';
import { SC_DOC } from '../../shared';
import { METER_GROUP_API, METER_GROUP_CODE } from './meter-group-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxMeterGroup],
  templateUrl: './meter-group-page.html',
})
export default class MeterGroupPage {
  protected readonly storage: FxMeterItem[] = [
    { label: 'Apps', value: 16 },
    { label: 'Messages', value: 8, severity: 'success' },
    { label: 'Media', value: 24, severity: 'warn' },
    { label: 'System', value: 10, color: '#8b5cf6' },
  ];

  protected readonly code = METER_GROUP_CODE;
  protected readonly api = METER_GROUP_API;
}
