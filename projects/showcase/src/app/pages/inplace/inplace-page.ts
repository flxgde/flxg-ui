import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { INPLACE_API } from './inplace-page.api';
import { InplaceBasicExample } from './examples/basic.example';
import { InplaceInputExample } from './examples/input.example';
import { InplaceDisabledExample } from './examples/disabled.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, InplaceBasicExample, InplaceInputExample, InplaceDisabledExample],
  templateUrl: './inplace-page.html',
})
export default class InplacePage {
  protected readonly api = INPLACE_API;
}
