import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { injectId } from '@flxg/ui/private';
import { FxDatePicker, FxDateRange } from '@flxg/ui/datepicker';
import { FxTableColumn } from './column';
import { dateFilterValue } from './table-date-match';

/**
 * The control of a `date` column filter: a date picker, a range picker for `matchMode: 'between'`. The value is a
 * `Date` (or an `FxDateRange`; ISO strings from a restored state are accepted); clearing the picker emits `null`
 * (no filter). Used by `fx-table-filter-field`, so the header popover and the filter panel render the same control.
 * The calendar opens in its own overlay above the popover / panel and takes Escape first.
 */
@Component({
  selector: 'fx-table-date-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxDatePicker],
  host: { class: 'block' },
  template: `
    <label class="sr-only" [for]="inputId">{{ label() }}</label>
    <fx-datepicker
      fluid
      showClear
      size="sm"
      [inputId]="inputId"
      [selectionMode]="range() ? 'range' : 'single'"
      [value]="pickerValue()"
      (valueChange)="onPick($event)"
    />
  `,
})
export class FxTableDateFilter {
  protected readonly inputId = injectId('table-date-filter');

  readonly column = input.required<FxTableColumn>();
  /** The filter value: `Date`, `FxDateRange` or ISO strings of them. A model: the filter writes it itself and emits `valueChange`; typed `unknown` because one field hosts every filter type. */
  readonly value = model<unknown>();
  /** Accessible name of the field (the column header). */
  readonly label = input<string>();

  protected readonly range = computed(() => this.column().matchMode === 'between');
  protected readonly pickerValue = computed(() =>
    dateFilterValue(this.value(), this.range() ? 'between' : 'dateIs'),
  );

  protected onPick(value: Date | FxDateRange | null): void {
    const empty = value && !(value instanceof Date) && !value.start && !value.end;
    this.value.set(empty ? null : value);
  }
}
