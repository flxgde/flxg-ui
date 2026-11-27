import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TreeSelectBasicExample } from './examples/basic.example';
import { TreeSelectCheckboxExample } from './examples/checkbox.example';
import { TreeSelectFilterExample } from './examples/filter.example';
import { TreeSelectTemplatesExample } from './examples/templates.example';
import { TREE_SELECT_API } from './tree-select-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TreeSelectBasicExample,
    TreeSelectCheckboxExample,
    TreeSelectFilterExample,
    TreeSelectTemplatesExample,
  ],
  templateUrl: './tree-select-page.html',
})
export default class TreeSelectPage {
  protected readonly api = TREE_SELECT_API;
}
