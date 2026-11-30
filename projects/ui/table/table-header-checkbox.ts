import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { injectTable } from './table-api';

/**
 * Select-all checkbox for a custom header (PrimeNG: `<p-tableHeaderCheckbox>`): selects the whole filtered result,
 * not just the page. Only rendered with `selectionMode="multiple"`.
 */
@Component({
  selector: 'fx-table-header-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox],
  host: { class: 'inline-flex' },
  template: `
    @if (table.selectionMode() === 'multiple') {
      <fx-checkbox
        [aria-label]="labels.selectAll"
        [value]="table.allState().checked"
        [indeterminate]="table.allState().indeterminate"
        [disabled]="table.allState().empty"
        (valueChange)="table.toggleAll()"
      />
    }
  `,
})
export class FxTableHeaderCheckbox {
  protected readonly table = injectTable();
  protected readonly labels = injectFxConfig().labels;
}
