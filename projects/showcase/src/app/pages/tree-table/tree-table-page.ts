import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TreeTableBasicExample } from './examples/basic.example';
import { TreeTableCheckboxExample } from './examples/checkbox.example';
import { TreeTableLoadingExample } from './examples/loading.example';
import { TreeTableTemplateExample } from './examples/template.example';
import { TREE_TABLE_API } from './tree-table-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TreeTableBasicExample,
    TreeTableCheckboxExample,
    TreeTableTemplateExample,
    TreeTableLoadingExample,
  ],
  templateUrl: './tree-table-page.html',
})
export default class TreeTablePage {
  protected readonly api = TREE_TABLE_API;
}
