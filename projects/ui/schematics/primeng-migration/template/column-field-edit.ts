import type * as Compiler from '@angular/compiler';
import { bump } from '../report/rewrites';
import type { TemplateContext } from './element-edits';

/** `pReorderableColumn` -> `[fxReorderableColumn]="col.field"`: replaces the whole attribute. */
export function bindColumnField(
  ctx: TemplateContext,
  node: { sourceSpan: Compiler.ParseSourceSpan },
  directive: string,
  field: string,
): void {
  const { start, end } = node.sourceSpan;
  ctx.edits.push({
    pos: start.offset,
    length: end.offset - start.offset,
    text: `[${directive}]="${field}"`,
  });
  bump(ctx.rewrites, 'attributes');
}
