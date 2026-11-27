import { Component } from '@angular/core';
import { FxTag } from '@flxg/ui/tag';
// TODO(flxg-migration): Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxg/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`).
import type { FxMenuItem } from '@flxg/ui/menu';
import type { FxTreeNode } from '@flxg/ui';
import { FxBreadcrumb } from '@flxg/ui/breadcrumb';

@Component({
  selector: 'app-tags',
  imports: [FxBreadcrumb, FxTag],
  template: `<fx-breadcrumb [model]="crumbs" /><fx-tag value="x" />`,
})
export class Tags {
  crumbs: FxMenuItem[] = [];
  nodes: FxTreeNode[] = [];
}
