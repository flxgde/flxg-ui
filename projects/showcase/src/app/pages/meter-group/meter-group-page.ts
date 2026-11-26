import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { METER_GROUP_API } from './meter-group-page.api';
import { MeterGroupBasicExample } from './examples/basic.example';
import { MeterGroupOptionsExample } from './examples/options.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, MeterGroupBasicExample, MeterGroupOptionsExample],
  templateUrl: './meter-group-page.html',
})
export default class MeterGroupPage {
  protected readonly api = METER_GROUP_API;
}
