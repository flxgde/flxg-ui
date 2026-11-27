import { Directive, TemplateRef, inject, input } from '@angular/core';
import { FxTreeNodeContext } from './tree.types';

/**
 * Replaces the label of a node. Without `type` it is the default template, with `type` it is used
 * for nodes whose `node.type` is equal (PrimeNG: `pTemplate="folder"`).
 *
 * ```html
 * <ng-template fxTreeNode let-node>{{ node.label }}</ng-template>
 * <ng-template fxTreeNode type="folder" let-node><b>{{ node.label }}</b></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTreeNode]' })
export class FxTreeNodeTemplate {
  readonly template = inject<TemplateRef<FxTreeNodeContext>>(TemplateRef);
  /** Matches `node.type`; leave empty for the default template. */
  readonly type = input<string>();

  static ngTemplateContextGuard(_dir: FxTreeNodeTemplate, ctx: unknown): ctx is FxTreeNodeContext {
    return !!ctx;
  }
}
