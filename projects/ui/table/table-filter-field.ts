import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  model,
  output,
} from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxInput } from '@flxgde/ui/input';
import { FxSelectButton } from '@flxgde/ui/select-button';
import { FxTableColumn } from './column';
import { FxTableDateFilter } from './table-date-filter';
import { FxTableFilterContext } from './table-filter-template';
import { FxTableOptionsFilter } from './table-options-filter';

/**
 * The control of one column filter (text input, yes / no select, option checkboxes, date picker or a custom `fxFilter` template), without label or
 * clear button. Shared by the header popover (`fx-table-column-filter`) and the filter panel.
 */
@Component({
  selector: 'fx-table-filter-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, FxInput, FxSelectButton, FxTableOptionsFilter, FxTableDateFilter],
  host: { class: 'block' },
  templateUrl: './table-filter-field.html',
})
export class FxTableFilterField {
  private readonly labels = injectFxConfig().labels;

  readonly column = input.required<FxTableColumn>();
  /** Current filter value of the column. A model: the filter writes it itself and emits `valueChange`; typed `unknown` because one field hosts every filter type. */
  readonly value = model<unknown>();
  /** The `ng-template[fxFilter]` of a `custom` column. */
  readonly template = input<TemplateRef<FxTableFilterContext>>();
  /** Accessible name of the control. */
  readonly label = input<string>();
  /** A custom template called `close()`. */
  readonly closeRequested = output<void>();

  protected readonly booleanOptions = computed(() => [
    { label: this.labels.yes, value: true },
    { label: this.labels.no, value: false },
  ]);
  protected readonly context = computed<FxTableFilterContext>(() => ({
    $implicit: this.value(),
    filter: (value) => this.value.set(value),
    close: () => this.closeRequested.emit(),
    column: this.column(),
  }));

  protected onText(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
  }
}
