import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TOAST_API, TOAST_CODE } from './toast-page.api';
import { ToastSeveritiesExample } from './examples/severities.example';
import { ToastTemplateExample } from './examples/template.example';
import { ToastOptionsExample } from './examples/options.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, ToastSeveritiesExample, ToastOptionsExample, ToastTemplateExample],
  templateUrl: './toast-page.html',
})
export default class ToastPage {
  protected readonly code = TOAST_CODE;
  protected readonly api = TOAST_API;
}
