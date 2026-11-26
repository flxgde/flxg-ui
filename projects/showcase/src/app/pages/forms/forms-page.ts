import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { FormsReactiveExample } from './examples/reactive.example';
import { FormsSignalFormsExample } from './examples/signal-forms.example';
import { FormsSignalsExample } from './examples/signals.example';
import { FormsTemplateDrivenExample } from './examples/template-driven.example';
import { FORMS_API } from './forms-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    FormsSignalsExample,
    FormsTemplateDrivenExample,
    FormsReactiveExample,
    FormsSignalFormsExample,
  ],
  templateUrl: './forms-page.html',
})
export default class FormsPage {
  protected readonly api = FORMS_API;
}
