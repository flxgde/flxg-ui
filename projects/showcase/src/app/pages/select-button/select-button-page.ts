import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { SelectButtonMultipleExample } from './examples/multiple.example';
import { SelectButtonObjectsExample } from './examples/objects.example';
import { SelectButtonSingleExample } from './examples/single.example';
import { SELECT_BUTTON_API } from './select-button-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    SelectButtonSingleExample,
    SelectButtonObjectsExample,
    SelectButtonMultipleExample,
  ],
  templateUrl: './select-button-page.html',
})
export default class SelectButtonPage {
  protected readonly api = SELECT_BUTTON_API;
}
