import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { FieldRequiredExample } from './examples/required.example';
import { FieldFloatLabelExample } from './examples/float-label.example';
import { FieldFloatLabelTextareaExample } from './examples/float-label-textarea.example';
import { FieldGroupExample } from './examples/group.example';
import { FieldIconExample } from './examples/icon.example';
import { FieldIftaLabelExample } from './examples/ifta-label.example';
import { FieldValidationExample } from './examples/validation.example';
import { FIELD_API } from './field-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    FieldRequiredExample,
    FieldIconExample,
    FieldGroupExample,
    FieldFloatLabelExample,
    FieldFloatLabelTextareaExample,
    FieldValidationExample,
    FieldIftaLabelExample,
  ],
  templateUrl: './field-page.html',
})
export default class FieldPage {
  protected readonly api = FIELD_API;
}
