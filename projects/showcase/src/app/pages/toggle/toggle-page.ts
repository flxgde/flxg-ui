import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxToggle } from '@flxg/ui/toggle';
import { SC_DOC } from '../../shared';
import { TOGGLE_CODE, TOGGLE_API } from './toggle-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxToggle],
  templateUrl: './toggle-page.html',
})
export default class TogglePage {
  protected readonly notifications = signal(true);

  protected readonly code = TOGGLE_CODE;

  protected readonly api = TOGGLE_API;
}
