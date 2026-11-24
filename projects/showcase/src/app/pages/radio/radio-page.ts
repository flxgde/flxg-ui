import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxRadio, FxRadioGroup } from '@flxg/ui/radio';
import { SC_DOC } from '../../shared';
import { RADIO_CODE, RADIO_GROUP_API, RADIO_API } from './radio-page.examples';

interface Plan {
  id: number;
  name: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxRadioGroup, FxRadio],
  templateUrl: './radio-page.html',
})
export default class RadioPage {
  protected readonly color = signal<string | null>('green');
  protected readonly plans: Plan[] = [
    { id: 1, name: 'Free' },
    { id: 2, name: 'Pro' },
    { id: 3, name: 'Enterprise' },
  ];
  // Copy to demonstrate compareWith (different object reference).
  protected readonly plan = signal<Plan | null>({ id: 2, name: 'Pro' });
  protected readonly byId = (a: Plan | null, b: Plan | null) => a?.id === b?.id;

  protected readonly code = RADIO_CODE;

  protected readonly groupApi = RADIO_GROUP_API;
  protected readonly radioApi = RADIO_API;
}
