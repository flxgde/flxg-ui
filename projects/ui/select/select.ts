import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  contentChild,
  input,
  model,
} from '@angular/core';
import { isSelected, provideFxValueAccessor } from '@flxg/ui';
import { FxDropdownControl, FxOptionItem, FxOptionList, flattenEntries } from '@flxg/ui/listbox';
import { FxSpinner } from '@flxg/ui/spinner';
import { FxSelectedTemplate } from './selected-template';

const OPEN_KEYS = ['ArrowDown', 'ArrowUp', 'Enter', ' '];

/**
 * Dropdown for a single value. Options can be strings, numbers or objects (`optionLabel`,
 * `optionValue`, `optionDisabled`, `dataKey` – same names as PrimeNG), grouped, filtered and
 * virtually scrolled. Keyboard: arrows / Enter / Space open, arrows move, Enter selects, Escape closes.
 *
 * ```html
 * <fx-select [options]="cities" optionLabel="name" optionValue="id" placeholder="City" [(ngModel)]="cityId" />
 * ```
 *
 * CSS variables: `--fx-input-radius`, `--fx-option-list-max-height`, `--fx-overlay-radius`.
 */
@Component({
  selector: 'fx-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, FxOptionList, FxSpinner],
  providers: [provideFxValueAccessor(() => FxSelect)],
  host: { '[class]': 'hostClasses()' },
  templateUrl: './select.html',
})
export class FxSelect extends FxDropdownControl<unknown> {
  protected readonly selectedTemplate = contentChild(FxSelectedTemplate);

  readonly value = model<unknown>(null);
  /** Clear button that sets the value to `null`. */
  readonly showClear = input(false, { transform: booleanAttribute });
  /** Check icon on the selected option. */
  readonly checkmark = input(false, { transform: booleanAttribute });

  protected readonly selectedItem = computed(() =>
    flattenEntries(this.allEntries()).find((item) => item.selected),
  );
  protected readonly clearVisible = computed(
    () => this.showClear() && !!this.selectedItem() && !this.isDisabled(),
  );

  protected isSelectedValue(optionValue: unknown): boolean {
    return isSelected(this.value(), optionValue, false, this.dataKey());
  }

  protected override triggerExtra(): string {
    return this.clearVisible() ? 'pe-9' : '';
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.isOpen()) {
      this.optionList()?.handleKeydown(event);
    } else if (OPEN_KEYS.includes(event.key)) {
      event.preventDefault();
      this.open();
    }
  }

  protected select(item: FxOptionItem): void {
    this.updateValue(item.value);
    this.closePopup();
  }

  protected clear(): void {
    this.updateValue(null);
    this.focusTrigger();
  }

  protected override coerceValue(value: unknown): unknown {
    return value ?? null;
  }
}
