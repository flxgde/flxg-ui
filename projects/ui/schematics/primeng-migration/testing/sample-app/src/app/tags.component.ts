import { Component } from '@angular/core';
import { FxTag } from '@flxgde/ui/tag';
import type { MenuItem, TreeNode } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { TagModule as PTag } from 'primeng/tag';

@Component({
  selector: 'app-tags',
  imports: [BreadcrumbModule, PTag],
  template: `<p-breadcrumb [model]="crumbs" /><p-tag value="x" />`,
})
export class Tags {
  crumbs: MenuItem[] = [];
  nodes: TreeNode[] = [];
}
