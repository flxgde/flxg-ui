import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { SC_DOC } from '../../shared';
import { CHECKBOX_CODE, CHECKBOX_API } from './checkbox-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxCheckbox],
  templateUrl: './checkbox-page.html',
})
export default class CheckboxPage {
  protected readonly accepted = signal(false);
  protected readonly items = signal([
    { label: 'Apples', checked: true },
    { label: 'Pears', checked: false },
    { label: 'Cherries', checked: false },
  ]);
  protected readonly all = computed(() => this.items().every((i) => i.checked));
  protected readonly some = computed(() => !this.all() && this.items().some((i) => i.checked));

  protected setAll(checked: boolean): void {
    this.items.update((items) => items.map((i) => ({ ...i, checked })));
  }

  protected setItem(index: number, checked: boolean): void {
    this.items.update((items) => items.map((i, n) => (n === index ? { ...i, checked } : i)));
  }

  protected readonly code = CHECKBOX_CODE;

  protected readonly api = CHECKBOX_API;
}
