import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxOptionTemplate } from '@flxg/ui/listbox';
import { FxSelectButton } from '@flxg/ui/select-button';
import { SC_DOC } from '../../shared';
import { SELECT_BUTTON_API, SELECT_BUTTON_CODE } from './select-button-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxSelectButton, FxOptionTemplate],
  templateUrl: './select-button-page.html',
})
export default class SelectButtonPage {
  protected readonly code = SELECT_BUTTON_CODE;
  protected readonly api = SELECT_BUTTON_API;

  protected readonly ranges = ['Day', 'Week', 'Month'];
  protected readonly views = [
    { id: 'list', name: 'List' },
    { id: 'grid', name: 'Grid' },
    { id: 'map', name: 'Map', off: true },
  ];
  protected readonly range = signal<string | null>('Week');
  protected readonly view = signal<string | null>('list');
  protected readonly days = signal<string[]>(['Mon']);
  protected readonly weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
}
