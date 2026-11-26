import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ScCode, SC_DOC } from '../../shared';
import { TableBasicExample } from './examples/basic.example';
import { TableSortingExample } from './examples/sorting.example';
import { TableMultiSortExample } from './examples/multi-sort.example';
import { TablePaginatorExample } from './examples/paginator.example';
import { TableFiltersExample } from './examples/filters.example';
import { TableSelectionExample } from './examples/selection.example';
import { TableExpansionExample } from './examples/expansion.example';
import { TableTemplateExample } from './examples/template.example';
import { TableFilterPanelExample } from './examples/filter-panel.example';
import { TableLazyExample } from './examples/lazy.example';
import { TableStateStorageExample } from './examples/state-storage.example';
import { TableCustomFilterExample } from './examples/custom-filter.example';
import { TableScrollExample } from './examples/scroll.example';
import { TableVirtualScrollExample } from './examples/virtual-scroll.example';
import { TableCustomCellsExample } from './examples/custom-cells.example';
import { TableLoadingExample } from './examples/loading.example';
import { TableEmptyExample } from './examples/empty.example';
import { TABLE_API } from './table-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TableBasicExample,
    TableSortingExample,
    TableMultiSortExample,
    TablePaginatorExample,
    TableFiltersExample,
    TableSelectionExample,
    TableExpansionExample,
    TableTemplateExample,
    TableFilterPanelExample,
    TableLazyExample,
    TableStateStorageExample,
    TableCustomFilterExample,
    TableScrollExample,
    TableVirtualScrollExample,
    TableCustomCellsExample,
    TableLoadingExample,
    TableEmptyExample,
  ],
  templateUrl: './table-page.html',
})
export default class TablePage {
  protected readonly api = TABLE_API;
  protected readonly storageCode: ScCode = {
    html: `<!-- Sort, filter and page survive a reload; works with and without lazy -->
<fx-table [value]="users" [columns]="columns" [rows]="10" stateStorage="session" stateKey="users-table" />`,
  };
}
