import type * as Compiler from '@angular/compiler';
import type { KeyMapping } from '../mapping';
import { bump } from '../report/rewrites';
import { todoInsert } from './todo-comment';
import type { TemplateContext } from './element-edits';

/**
 * Renames the context keys of a migrated body template whose name changed (`let-i="rowIndex"` ->
 * `let-i="index"`). Only the key is replaced: the variable keeps its name, so reads and shadowing are untouched.
 */
export function keyEdits(
  template: Compiler.TmplAstTemplate,
  mapping: KeyMapping,
  ctx: TemplateContext,
): void {
  const notes: string[] = [];
  for (const v of template.variables) {
    const to = mapping.keys[v.value];
    const span = v.valueSpan;
    if (!to || !span || ctx.text.slice(span.start.offset, span.end.offset) !== v.value) continue;
    ctx.edits.push({ pos: span.start.offset, length: v.value.length, text: to });
    bump(ctx.rewrites, 'contexts');
    const note = mapping.notes[v.value];
    if (note) notes.push(note);
  }
  if (!ctx.insertTodos || notes.length === 0) return;
  const insert = todoInsert(
    ctx.text,
    template.startSourceSpan.start.offset,
    notes,
    ctx.site,
    ctx.eol,
  );
  if (insert) {
    ctx.edits.push({ pos: insert.pos, length: 0, text: insert.text });
    ctx.todos += insert.count;
  }
}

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
