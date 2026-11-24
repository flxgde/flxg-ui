import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { injectFxConfig } from '@flxg/ui';
import { FxCheckbox } from '@flxg/ui/checkbox';
import { FX_TABLE } from './table-api';

/** Selection checkbox of a row in a custom row (PrimeNG: `<p-tableCheckbox [value]="row">`). */
@Component({
  selector: 'fx-table-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxCheckbox],
  host: { class: 'inline-flex' },
  template: `
    <fx-checkbox
      [aria-label]="labels.selectRow"
      [value]="table.isSelected(row())"
      (valueChange)="table.toggleRow(row())"
    />
  `,
})
export class FxTableCheckbox {
  protected readonly table = inject(FX_TABLE);
  protected readonly labels = injectFxConfig().labels;

  /** The row this checkbox selects. */
  readonly row = input.required<unknown>();
}
