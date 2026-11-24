import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  input,
  output,
  viewChild,
} from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxButton } from '@flxg/ui/button';
import { FxInput } from '@flxg/ui/input';
import { FxPopover, FxPopoverTrigger } from '@flxg/ui/popover';
import { FxSelectButton } from '@flxg/ui/select-button';
import { FxTableColumn } from './column';
import { FILTER_BODY, FILTER_BUTTON, FILTER_BUTTON_ACTIVE } from './table-column-filter.styles';
import { FxTableFilterContext } from './table-filter-template';
import { isFilterActive } from './table-filter';

/** Filter button of a column header with a popover: text input, yes / no select or a custom template. */
@Component({
  selector: 'fx-table-column-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, FxButton, FxInput, FxPopover, FxPopoverTrigger, FxSelectButton],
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
  /** Current filter value of the column. */
  readonly value = input<unknown>();
  /** The `ng-template[fxFilter]` of a `custom` column. */
  readonly template = input<TemplateRef<FxTableFilterContext>>();
  readonly valueChange = output<unknown>();

  private readonly popover = viewChild(FxPopover);
  protected readonly active = computed(() => isFilterActive(this.value()));
  protected readonly label = computed(() =>
    this.labels.filterColumn.replace('{0}', this.column().header ?? this.column().field),
  );
  protected readonly booleanOptions = computed(() => [
    { label: this.labels.yes, value: true },
    { label: this.labels.no, value: false },
  ]);
  protected readonly context = computed<FxTableFilterContext>(() => ({
    $implicit: this.value(),
    filter: (value) => this.valueChange.emit(value),
    close: () => this.popover()?.close(),
    column: this.column(),
  }));

  protected onText(event: Event): void {
    this.valueChange.emit((event.target as HTMLInputElement).value);
  }

  protected clear(): void {
    this.valueChange.emit(null);
  }
}
