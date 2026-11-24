import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  model,
  numberAttribute,
} from '@angular/core';
import { isSelected, provideFxValueAccessor, toggleValue } from '@flxg/ui';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxChip } from '@flxg/ui/chip';
import { FxDropdownControl, FxOptionItem, FxOptionList, flattenEntries } from '@flxg/ui/listbox';
import { FxSpinner } from '@flxg/ui/spinner';
import { orderByOptions, summaryLabel } from './multiselect.utils';

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

/**
 * Dropdown for several values (array). Same options handling as `fx-select`; the selection is
 * shown as comma separated text or as removable chips. Selecting keeps the popup open.
 * Keyboard: arrows / Enter / Space open, arrows move, Enter / Space toggle, Escape closes,
 * Backspace on the closed control removes the last value.
 *
 * ```html
 * <fx-multiselect [options]="cities" optionLabel="name" display="chip" placeholder="Cities" [(ngModel)]="cities" />
 * ```
 *
 * CSS variables: `--fx-input-radius`, `--fx-option-list-max-height`, `--fx-overlay-radius`.
 */
@Component({
  selector: 'fx-multiselect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxOptionList, FxSpinner, FxChip, FxCheckbox],
  providers: [provideFxValueAccessor(() => FxMultiSelect)],
  host: { '[class]': 'hostClasses()' },
  templateUrl: './multiselect.html',
})
export class FxMultiSelect extends FxDropdownControl<unknown[]> {
  readonly value = model<unknown[]>([]);
  /** `chip` shows removable chips instead of comma separated text. */
  readonly display = input<'comma' | 'chip'>('comma');
  /** More selected options are summarized by `selectedItemsLabel`. */
  readonly maxSelectedLabels = input(3, { transform: numberAttribute });
  /** `{0}` = number of selected options. Default: `labels.itemsSelected`. */
  readonly selectedItemsLabel = input<string>();
  /** Toggle-all checkbox for the filtered, enabled options (hidden with `selectionLimit`). */
  readonly showToggleAll = input(true, { transform: booleanAttribute });
  /** Maximum number of selected options; the others become disabled. */
  readonly selectionLimit = input<number, unknown>(undefined, {
    transform: (v) => (v === undefined || v === null ? undefined : Number(v)),
  });

  protected readonly selectedItems = computed(() =>
    flattenEntries(this.allEntries()).filter((item) => item.selected),
  );
  protected readonly summary = computed(() =>
    this.selectedItems().length > this.maxSelectedLabels()
      ? summaryLabel(
          this.selectedItemsLabel() ?? this.config.labels.itemsSelected,
          this.selectedItems().length,
        )
      : '',
  );
  protected readonly commaText = computed(() =>
    this.selectedItems()
      .map((item) => item.label)
      .join(', '),
  );
  private readonly toggleable = computed(() =>
    flattenEntries(this.entries()).filter((item) => !item.disabled),
  );
  protected readonly allChecked = computed(
    () => this.toggleable().length > 0 && this.toggleable().every((item) => item.selected),
  );
  protected readonly someChecked = computed(
    () => !this.allChecked() && this.toggleable().some((item) => item.selected),
  );

  protected isSelectedValue(optionValue: unknown): boolean {
    return isSelected(this.value(), optionValue, true, this.dataKey());
  }

  protected override disableUnselected(): boolean {
    const limit = this.selectionLimit();
    return limit !== undefined && (this.value() ?? []).length >= limit;
  }

  protected override triggerExtra(): string {
    return this.display() === 'chip' ? 'h-auto' : '';
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.isOpen()) {
      this.optionList()?.handleKeydown(event);
    } else if (OPEN_KEYS.includes(event.key)) {
      event.preventDefault();
      this.open();
    } else if (event.key === 'Backspace' && !this.isDisabled()) {
      const last = this.selectedItems().at(-1);
      if (last) this.select(last);
    }
  }

  /** Toggles an option; the value stays in the order of the options. */
  protected select(item: FxOptionItem): void {
    this.setValue(toggleValue(this.value(), item.value, this.dataKey()));
  }

  protected toggleAll(checked: boolean): void {
    const ids = this.toggleable().map((item) => item.value);
    const rest = this.value().filter((v) => !isSelected(ids, v, true, this.dataKey()));
    this.setValue(checked ? [...rest, ...ids] : rest);
  }

  private setValue(value: unknown[]): void {
    this.updateValue(orderByOptions(value, flattenEntries(this.allEntries()), this.dataKey()));
  }

  protected override coerceValue(value: unknown): unknown[] {
    return Array.isArray(value) ? value : [];
  }
}
