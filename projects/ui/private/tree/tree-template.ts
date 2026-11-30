import { TemplateRef } from '@angular/core';
import { FxTreeNode } from '@flxg/ui';

/**
 * Template for `node`: the one whose `type` equals `node.type`, else the default template (no `type`).
 * Works on the `fxTreeNode` template directives (structurally, so this file needs no import of `@flxg/ui/tree`).
 */
export function treeTemplateFor<C>(
  templates: readonly { type(): string | undefined; template: TemplateRef<C> }[],
  node: FxTreeNode,
): TemplateRef<C> | undefined {
  const match = (type: string | undefined) => templates.find((t) => t.type() === type);
  return (match(node.type) ?? match(undefined))?.template;
}
