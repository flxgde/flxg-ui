import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { MultiselectRequiredExample } from './examples/required.example';
import { MultiselectBasicExample } from './examples/basic.example';
import { MultiselectChipsExample } from './examples/chips.example';
import { MultiselectFilterExample } from './examples/filter.example';
import { MultiselectGroupsExample } from './examples/groups.example';
import { MultiselectLimitExample } from './examples/limit.example';
import { MultiselectStatesExample } from './examples/states.example';
import { MultiselectSummaryExample } from './examples/summary.example';
import { MultiselectVirtualExample } from './examples/virtual.example';
import { MULTISELECT_API } from './multiselect-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    MultiselectRequiredExample,
    MultiselectBasicExample,
    MultiselectChipsExample,
    MultiselectGroupsExample,
    MultiselectFilterExample,
    MultiselectLimitExample,
    MultiselectSummaryExample,
    MultiselectVirtualExample,
    MultiselectStatesExample,
  ],
  templateUrl: './multiselect-page.html',
})
export default class MultiselectPage {
  protected readonly api = MULTISELECT_API;
}
