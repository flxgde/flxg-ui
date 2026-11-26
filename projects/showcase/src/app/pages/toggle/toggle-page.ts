import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { ToggleBasicExample } from './examples/basic.example';
import { ToggleStatesExample } from './examples/states.example';
import { TOGGLE_API } from './toggle-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, ToggleBasicExample, ToggleStatesExample],
  templateUrl: './toggle-page.html',
})
export default class TogglePage {
  protected readonly api = TOGGLE_API;
}
