import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { CHECKBOX_API } from './checkbox-page.api';
import { CheckboxBasicExample } from './examples/basic.example';
import { CheckboxIndeterminateExample } from './examples/indeterminate.example';
import { CheckboxStatesExample } from './examples/states.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, CheckboxBasicExample, CheckboxStatesExample, CheckboxIndeterminateExample],
  templateUrl: './checkbox-page.html',
})
export default class CheckboxPage {
  protected readonly api = CHECKBOX_API;
}
