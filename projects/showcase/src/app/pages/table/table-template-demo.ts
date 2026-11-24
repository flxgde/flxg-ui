import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxInput } from '@flxg/ui/input';
import { FxTag } from '@flxg/ui/tag';
import {
  FxRowExpansion,
  FxRowToggler,
  FxSelectableRow,
  FxSortable,
  FxTable,
  FxTableCaption,
  FxTableCheckbox,
  FxTableColgroup,
  FxTableEmpty,
  FxTableFilter,
  FxTableHeaderCheckbox,
  FxTableHeaderTemplate,
  FxTableRowTemplate,
  FxTableSortIcon,
  FxTableState,
} from '@flxg/ui/table';
import { MEMBERS, TEAMS } from './table-page.columns';

/** The template mode demo: a typical PrimeNG migration with custom header and body rows. */
@Component({
  selector: 'sc-table-template-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FxInput,
    FxTag,
    FxTable,
    FxTableCaption,
    FxTableColgroup,
    FxTableHeaderTemplate,
    FxTableRowTemplate,
    FxTableEmpty,
    FxRowExpansion,
    FxSortable,
    FxTableSortIcon,
    FxTableFilter,
    FxSelectableRow,
    FxTableCheckbox,
    FxTableHeaderCheckbox,
    FxRowToggler,
  ],
  host: { class: 'block w-full' },
  templateUrl: './table-template-demo.html',
})
export class TableTemplateDemo {
  protected readonly members = MEMBERS;
  protected readonly teams = TEAMS;
  protected readonly selection = signal<unknown[]>([]);
  protected readonly expanded = signal<Record<string, boolean>>({});
  protected readonly state = signal<FxTableState | undefined>(undefined);
}
