import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { injectId, provideFxValueAccessor, FxOptionItem } from '@flxgde/ui';
import { isSelected, selectedLookup, toggleValue } from '@flxgde/ui/private';
import { FxOptionList } from './option-list';
import { FxOptionsControl } from './options-control';

/**
 * Always visible list of options. Single selection by default, `multiple` for an array value.
 * Objects work like in PrimeNG: `optionLabel` / `optionValue` / `optionDisabled` (key or function),
 * `dataKey`, groups, filter and virtual scrolling.
 *
 * ```html
 * <fx-listbox [options]="cities" optionLabel="name" [(value)]="city" />
 * <fx-listbox [options]="cities" optionLabel="name" multiple checkbox filter formControlName="cities" />
 * ```
 *
 * CSS variables: `--fx-listbox-max-height`, `--fx-input-radius`.
 */
@Component({
  selector: 'fx-listbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxOptionList],
  providers: [provideFxValueAccessor(() => FxListbox)],
  host: {
    class:
      'block overflow-hidden rounded-[var(--fx-input-radius,var(--fx-radius))] border border-(--fx-control-border) bg-(--fx-control-bg) [--fx-option-list-max-height:var(--fx-listbox-max-height,15rem)] has-[[role=listbox]:focus-visible]:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)]',
    '[class.border-fx-danger]': 'errorState()',
  },
  template: `
    <fx-option-list
      focusable
      [listId]="listId"
      [entries]="entries()"
      [multiple]="multiple()"
      [checkbox]="multiple() && checkbox()"
      [filter]="filter()"
      [filterPlaceholder]="filterPlaceholder()"
      [aria-label]="ariaLabel()"
      [invalid]="errorState()"
      [optionTemplate]="optionTemplate()?.template"
      [groupTemplate]="groupTemplate()?.template"
      [emptyMessage]="emptyMessage() ?? config.labels.noOptions"
      [noResultsMessage]="emptyFilterMessage() ?? config.labels.noResults"
      [virtualScroll]="virtualScroll()"
      [virtualScrollItemSize]="virtualScrollItemSize()"
      [dataKey]="dataKey()"
      [(query)]="query"
      (optionSelect)="select($event)"
      (blurred)="markTouched()"
    />
  `,
})
export class FxListbox extends FxOptionsControl<unknown> {
  protected readonly listId = injectId('listbox');

  /** Single: the option value or `null`. Multiple: an array. */
  readonly value = model<unknown>(null);
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Checkbox in front of each option (with `multiple`). */
  readonly checkbox = input(false, { transform: booleanAttribute });

  protected selectionTest(): (optionValue: unknown) => boolean {
    const value = this.value();
    if (!this.multiple())
      return (optionValue) => isSelected(value, optionValue, false, this.dataKey());
    return selectedLookup(Array.isArray(value) ? value : [], this.dataKey());
  }

  protected select(item: FxOptionItem): void {
    this.updateValue(
      this.multiple()
        ? toggleValue(this.value() as unknown[] | null, item.value, this.dataKey())
        : item.value,
    );
  }

  protected override coerceValue(value: unknown): unknown {
    return this.multiple() ? (value ?? []) : (value ?? null);
  }
}
