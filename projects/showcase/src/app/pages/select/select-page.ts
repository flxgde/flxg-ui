import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxFloatLabel } from '@flxg/ui/field';
import { FxOptionTemplate } from '@flxg/ui/listbox';
import { FxSelect, FxSelectedTemplate } from '@flxg/ui/select';
import { SC_DOC } from '../../shared';
import { SELECT_API, SELECT_CODE } from './select-page.examples';

interface City {
  id: number;
  name: string;
  country: string;
  off?: boolean;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FormsModule, FxSelect, FxSelectedTemplate, FxOptionTemplate, FxFloatLabel],
  templateUrl: './select-page.html',
})
export default class SelectPage {
  protected readonly code = SELECT_CODE;
  protected readonly api = SELECT_API;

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

  protected readonly fruit = signal<string | null>(null);
  protected readonly cityId = signal<number | null>(2);
  protected readonly city = signal<City | null>(null);
  protected readonly group = signal<string | null>(null);
  protected readonly floating = signal<string | null>(null);
  protected readonly big = signal<string | null>(null);
}
