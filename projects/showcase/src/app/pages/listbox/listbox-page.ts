import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { ListboxRequiredExample } from './examples/required.example';
import { ListboxBasicExample } from './examples/basic.example';
import { ListboxGroupsExample } from './examples/groups.example';
import { ListboxMultipleExample } from './examples/multiple.example';
import { ListboxObjectsExample } from './examples/objects.example';
import { ListboxTemplateExample } from './examples/template.example';
import { ListboxVirtualExample } from './examples/virtual.example';
import { LISTBOX_API } from './listbox-page.api';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SC_DOC,
    ListboxRequiredExample,
    ListboxBasicExample,
    ListboxObjectsExample,
    ListboxMultipleExample,
    ListboxTemplateExample,
    ListboxGroupsExample,
    ListboxVirtualExample,
  ],
  templateUrl: './listbox-page.html',
})
export default class ListboxPage {
  protected readonly api = LISTBOX_API;
}
