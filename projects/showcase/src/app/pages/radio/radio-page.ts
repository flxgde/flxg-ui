import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { RadioBasicExample } from './examples/basic.example';
import { RadioObjectsExample } from './examples/objects.example';
import { RadioStatesExample } from './examples/states.example';
import { RADIO_API, RADIO_GROUP_API } from './radio-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, RadioBasicExample, RadioStatesExample, RadioObjectsExample],
  templateUrl: './radio-page.html',
})
export default class RadioPage {
  protected readonly groupApi = RADIO_GROUP_API;
  protected readonly radioApi = RADIO_API;
}
