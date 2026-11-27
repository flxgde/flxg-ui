import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { TreeBasicExample } from './examples/basic.example';
import { TreeCheckboxExample } from './examples/checkbox.example';
import { TreeFilterExample } from './examples/filter.example';
import { TreeLazyExample } from './examples/lazy.example';
import { TreeTemplatesExample } from './examples/templates.example';
import { TREE_API } from './tree-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    TreeBasicExample,
    TreeCheckboxExample,
    TreeLazyExample,
    TreeFilterExample,
    TreeTemplatesExample,
  ],
  templateUrl: './tree-page.html',
})
export default class TreePage {
  protected readonly api = TREE_API;
}
