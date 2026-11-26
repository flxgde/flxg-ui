import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { CHIP_API } from './chip-page.api';
import { ChipBasicExample } from './examples/basic.example';
import { ChipRemovableExample } from './examples/removable.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, ChipBasicExample, ChipRemovableExample],
  templateUrl: './chip-page.html',
})
export default class ChipPage {
  protected readonly api = CHIP_API;
}
