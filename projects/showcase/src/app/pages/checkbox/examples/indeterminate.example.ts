import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FxCheckbox } from '@flxgde/ui/checkbox';

@Component({
  selector: 'sc-checkbox-indeterminate-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox],
  template: `
    <div class="flex flex-col gap-2">
      <fx-checkbox [value]="all()" [indeterminate]="some()" (valueChange)="setAll($event)">
        All
      </fx-checkbox>
      <div class="flex flex-col gap-2 pl-6">
        @for (item of items(); track item.label; let i = $index) {
          <fx-checkbox [value]="item.checked" (valueChange)="setItem(i, $event)">{{
            item.label
          }}</fx-checkbox>
        }
      </div>
    </div>
  `,
})
export class CheckboxIndeterminateExample {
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
}
