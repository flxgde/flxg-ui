import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  model,
} from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { fxFormat } from '@flxgde/ui/private';
import { FxButton } from '@flxgde/ui/button';
import { FxPopover, FxPopoverTrigger } from '@flxgde/ui/popover';
import { FxTableColumn } from './column';
import { FILTER_BODY, FILTER_BUTTON, FILTER_BUTTON_ACTIVE } from './table-column-filter.styles';
import { FxTableFilterContext } from './table-filter-template';
import { FxTableFilterField } from './table-filter-field';
import { isFilterActive } from './table-filter';

/** Filter button of a column header with a popover: text input, yes / no select or a custom template. */
@Component({
  selector: 'fx-table-column-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxPopover, FxPopoverTrigger, FxTableFilterField],
  host: { class: 'inline-flex' },
  templateUrl: './table-column-filter.html',
})
export class FxTableColumnFilter {
  protected readonly labels = injectFxConfig().labels;
  protected readonly styles = {
    button: FILTER_BUTTON,
    active: FILTER_BUTTON_ACTIVE,
    body: FILTER_BODY,
  };

  readonly column = input.required<FxTableColumn>();
  /** Current filter value of the column. A model: the filter writes it itself and emits `valueChange`; typed `unknown` because one field hosts every filter type. */
  readonly value = model<unknown>();
  /** The `ng-template[fxFilter]` of a `custom` column. */
  readonly template = input<TemplateRef<FxTableFilterContext>>();

  protected readonly active = computed(() => isFilterActive(this.value(), this.column()));
  protected readonly label = computed(() =>
    fxFormat(this.labels.filterColumn, [this.column().header ?? this.column().field]),
  );

  protected clear(): void {
    this.value.set(null);
  }
}
