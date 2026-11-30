import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  numberAttribute,
  output,
} from '@angular/core';
import { FxOptionTemplateRef } from './listbox.types';
import { FxOptionItem } from '@flxgde/ui';

/**
 * One row of the option list: presentation only, state and keyboard live in `fx-option-list`.
 * Embedded by `fx-option-list` – not for direct use, may change in any release.
 */
@Component({
  selector: 'fx-option',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: {
    role: 'option',
    '[class]': 'classes()',
    '[attr.id]': 'optionId()',
    '[attr.aria-selected]': 'item().selected',
    '[attr.aria-disabled]': 'item().disabled || null',
    '[attr.aria-setsize]': 'setSize() || null',
    '[attr.aria-posinset]': 'posInSet() || null',
    '[attr.data-active]': 'active() ? "" : null',
    '(click)': 'choose()',
    '(mousedown)': '$event.preventDefault()',
  },
  templateUrl: './option.html',
})
export class FxOption {
  readonly item = input.required<FxOptionItem>();
  readonly optionId = input.required<string>();
  readonly active = input(false, { transform: booleanAttribute });
  /** Checkbox look (multiple selection). */
  readonly checkbox = input(false, { transform: booleanAttribute });
  /** Check icon on the selected option. */
  readonly checkmark = input(false, { transform: booleanAttribute });
  readonly template = input<FxOptionTemplateRef>();
  readonly setSize = input(0, { transform: numberAttribute });
  readonly posInSet = input(0, { transform: numberAttribute });
  readonly selected = output<FxOptionItem>();

  protected readonly classes = computed(
    () =>
      'mx-1 flex cursor-pointer items-center gap-2 rounded-fx-sm px-3 py-1.5 text-sm text-fx-fg transition-colors duration-fx-fast ease-fx hover:bg-fx-bg-muted ' +
      'data-[active]:bg-fx-bg-emphasis aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent ' +
      (this.checkbox() ? '' : 'aria-selected:font-medium aria-selected:text-fx-primary-text'),
  );

  protected choose(): void {
    if (!this.item().disabled) this.selected.emit(this.item());
  }
}
