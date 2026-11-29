import { ChangeDetectionStrategy, Component, computed, input, model, signal } from '@angular/core';
import { filterOptions, fxEquals, injectFxConfig, optionLabel, optionValue } from '@flxg/ui';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FxInput } from '@flxg/ui/input';
import { FxTableColumn } from './column';
import { OPTIONS_EMPTY, OPTIONS_LIST } from './table-options-filter.styles';

/** An `options` filter shows a search field from this many options on. */
export const OPTIONS_FILTER_SEARCH_THRESHOLD = 8;

/**
 * The control of an `options` column filter: a list of checkboxes built from `filterOptions` (labels, values and
 * equality like the select: `optionLabel`, `optionValue`, `dataKey`). The value is the array of selected option
 * values; unchecking the last one emits `[]` (no filter). From 8 options on a search field narrows the list.
 * Used by `fx-table-filter-field`, so the header popover and the filter panel render the same list.
 */
@Component({
  selector: 'fx-table-options-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox, FxInput],
  host: { class: 'block' },
  templateUrl: './table-options-filter.html',
})
export class FxTableOptionsFilter {
  private readonly config = injectFxConfig();
  protected readonly labels = this.config.labels;
  protected readonly styles = { list: OPTIONS_LIST, empty: OPTIONS_EMPTY };

  readonly column = input.required<FxTableColumn>();
  /** Selected option values (an array). A model: the filter writes it itself and emits `valueChange`; typed `unknown` because one field hosts every filter type. */
  readonly value = model<unknown>();
  /** Accessible name of the list (the column header). */
  readonly label = input<string>();

  protected readonly query = signal('');
  private readonly options = computed(() => this.column().filterOptions ?? []);
  protected readonly searchable = computed(
    () => this.options().length >= OPTIONS_FILTER_SEARCH_THRESHOLD,
  );
  private readonly selected = computed(() => {
    const value = this.value();
    return Array.isArray(value) ? (value as unknown[]) : [];
  });
  private readonly entries = computed(() => {
    const column = this.column();
    const selected = this.selected();
    return this.options().map((option, index) => {
      const value = optionValue(option, column);
      return {
        index,
        option,
        value,
        label: optionLabel(option, column),
        checked: selected.some((item) => fxEquals(item, value, column.dataKey)),
      };
    });
  });
  protected readonly visible = computed(() => {
    const shown = new Set(
      filterOptions(this.options(), this.query(), undefined, this.column(), this.config.locale),
    );
    return this.entries().filter((entry) => shown.has(entry.option));
  });

  protected toggle(value: unknown, checked: boolean): void {
    const dataKey = this.column().dataKey;
    const rest = this.selected().filter((item) => !fxEquals(item, value, dataKey));
    this.value.set(checked ? [...rest, value] : rest);
  }
}
