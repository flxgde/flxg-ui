import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { POPOVER_API } from './popover-page.api';
import { PopoverBasicExample } from './examples/basic.example';
import { PopoverFormExample } from './examples/form.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, PopoverBasicExample, PopoverFormExample],
  templateUrl: './popover-page.html',
})
export default class PopoverPage {
  protected readonly api = POPOVER_API;
}
