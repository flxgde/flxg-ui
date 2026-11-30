import { Component } from '@angular/core';
import { FxTag } from '@flxgde/ui/tag';
// TODO(flxg-migration): Inside `<p-breadcrumb [model]>` use `FxBreadcrumbItem` (`@flxgde/ui/breadcrumb`) instead of `FxMenuItem` (same fields plus `ariaLabel`).
import type { FxMenuItem } from '@flxgde/ui/menu';
import type { FxTreeNode } from '@flxgde/ui';
import { FxBreadcrumb } from '@flxgde/ui/breadcrumb';

@Component({
  selector: 'app-tags',
  imports: [FxBreadcrumb, FxTag],
  template: `<fx-breadcrumb [model]="crumbs" /><fx-tag value="x" />`,
})
export class Tags {
  crumbs: FxMenuItem[] = [];
  nodes: FxTreeNode[] = [];
}
