import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { SelectRequiredExample } from './examples/required.example';
import { SelectBasicExample } from './examples/basic.example';
import { SelectFilterExample } from './examples/filter.example';
import { SelectFloatLabelExample } from './examples/float-label.example';
import { SelectGroupsExample } from './examples/groups.example';
import { SelectObjectsExample } from './examples/objects.example';
import { SelectStatesExample } from './examples/states.example';
import { SelectTemplatesExample } from './examples/templates.example';
import { SelectVirtualExample } from './examples/virtual.example';
import { SELECT_API } from './select-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    SelectRequiredExample,
    SelectBasicExample,
    SelectObjectsExample,
    SelectFilterExample,
    SelectGroupsExample,
    SelectTemplatesExample,
    SelectVirtualExample,
    SelectStatesExample,
    SelectFloatLabelExample,
  ],
  templateUrl: './select-page.html',
})
export default class SelectPage {
  protected readonly api = SELECT_API;
}
