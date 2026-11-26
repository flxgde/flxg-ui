import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_DOC } from '../../shared';
import { BREADCRUMB_API } from './breadcrumb-page.api';
import { BreadcrumbBasicExample } from './examples/basic.example';
import { BreadcrumbItemsExample } from './examples/items.example';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, BreadcrumbBasicExample, BreadcrumbItemsExample],
  templateUrl: './breadcrumb-page.html',
})
export default class BreadcrumbPage {
  protected readonly api = BREADCRUMB_API;
}
