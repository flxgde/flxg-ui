import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { FORMS_API } from './forms-page.api';
import { FORMS_CODE } from './forms-page.examples';
import { ScReactiveExample } from './reactive-example';
import { ScSignalFormsExample } from './signal-forms-example';
import { ScSignalsExample } from './signals-example';
import { ScTemplateDrivenExample } from './template-driven-example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    ScSignalsExample,
    ScTemplateDrivenExample,
    ScReactiveExample,
    ScSignalFormsExample,
  ],
  templateUrl: './forms-page.html',
})
export default class FormsPage {
  protected readonly code = FORMS_CODE;
  protected readonly api = FORMS_API;
}
