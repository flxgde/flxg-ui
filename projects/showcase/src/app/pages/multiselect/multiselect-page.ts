import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FxFloatLabel } from '@flxg/ui/field';
import { FxMultiSelect } from '@flxg/ui/multiselect';
import { SC_DOC } from '../../shared';
import { MULTISELECT_API, MULTISELECT_CODE } from './multiselect-page.examples';

interface City {
  id: number;
  name: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FormsModule, FxMultiSelect, FxFloatLabel],
  templateUrl: './multiselect-page.html',
})
export default class MultiselectPage {
  protected readonly code = MULTISELECT_CODE;
  protected readonly api = MULTISELECT_API;

  protected readonly cities: City[] = [
    { id: 1, name: 'Berlin' },
    { id: 2, name: 'Vienna' },
    { id: 3, name: 'Zurich' },
    { id: 4, name: 'Prague' },
    { id: 5, name: 'Paris' },
    { id: 6, name: 'Rome' },
  ];
  protected readonly groups = [
    { label: 'Germany', items: ['Berlin', 'Hamburg', 'Munich'] },
    { label: 'France', items: ['Lyon', 'Paris'] },
    { label: 'Italy', items: ['Milan', 'Rome'] },
  ];

  protected readonly basic = signal<City[]>([]);
  protected readonly chips = signal<City[]>([this.cities[0], this.cities[2]]);
  protected readonly grouped = signal<string[]>([]);
  protected readonly filtered = signal<City[]>([]);
  protected readonly limited = signal<City[]>([]);
  protected readonly many = signal<City[]>(this.cities.slice(0, 5));
  protected readonly floating = signal<City[]>([]);

  protected readonly items = Array.from({ length: 10000 }, (_, i) => `Item ${i + 1}`);
  protected readonly bigSelection = signal<string[]>([]);
}
