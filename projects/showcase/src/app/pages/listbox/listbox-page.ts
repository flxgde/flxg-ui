import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxListbox, FxOptionTemplate } from '@flxg/ui/listbox';
import { SC_DOC } from '../../shared';
import { LISTBOX_API, LISTBOX_CODE } from './listbox-page.examples';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FormsModule, FxListbox, FxOptionTemplate],
  templateUrl: './listbox-page.html',
})
export default class ListboxPage {
  protected readonly code = LISTBOX_CODE;
  protected readonly api = LISTBOX_API;

  protected readonly fruits = ['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'];
  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin', country: 'Germany' },
    { id: 2, name: 'Vienna', country: 'Austria' },
    { id: 3, name: 'Zurich', country: 'Switzerland' },
    { id: 4, name: 'Prague', country: 'Czechia', off: true },
    { id: 5, name: 'Paris', country: 'France' },
  ];
  protected readonly groups = [
    { label: 'Germany', items: ['Berlin', 'Hamburg', 'Munich'] },
    { label: 'France', items: ['Lyon', 'Paris'] },
    { label: 'Italy', items: ['Milan', 'Rome'] },
  ];
  protected readonly many = Array.from({ length: 10000 }, (_, i) => `Item ${i + 1}`);

  protected readonly fruit = signal<string | null>('Banana');
  protected readonly city = signal<City | null>(null);
  protected readonly selectedCities = signal<City[]>([this.cities[0]]);
  protected readonly manyValue = signal<string | null>(null);
}
