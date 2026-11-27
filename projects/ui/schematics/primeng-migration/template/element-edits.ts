import type * as Compiler from '@angular/compiler';
import { elements } from '../mapping';
import type { Edit } from '../ts/edit';
import { writtenAttributes, type Attr } from './written-attributes';
import { findAttribute, findInput, findOutput, todoText, type ElementInfo } from './match';
import { bindColumnField } from './column-field-edit';
import { valueFor } from './value-edits';
import { todoInsert, type TemplateSite } from './todo-comment';
import { unknownBindingsNote, type Binding } from './unknown-bindings';
import { bump, type RewriteKind, type Rewrites } from '../report/rewrites';

export interface TemplateContext {
  text: string;
  site: TemplateSite;
  eol: string;
  insertTodos: boolean;
  edits: Edit[];
  rewrites: Rewrites;
  todos: number;
}

/** True when a direct child is `<ng-template pTemplate="name">` or `<ng-template #name>`. */
function hasTemplate(el: Compiler.TmplAstElement, name: string): boolean {
  return el.children.some(
    (child) =>
      'tagName' in child &&
      child.tagName === 'ng-template' &&
      ((child as Compiler.TmplAstTemplate).attributes.some(
        (a) => a.name === 'pTemplate' && a.value === name,
      ) ||
        (child as Compiler.TmplAstTemplate).references.some(
          (r) => r.name === name && r.value === '',
        )),
  );
}

/** True when the handler of an output uses `$event` (the shape of the event changes with the rename). */
function usesEvent(node: Attr): boolean {
  const handler = (node as Compiler.TmplAstBoundEvent).handler as { source?: string | null };
  return /(?<![\w$.])\$event(?![\w$])/.test(handler.source ?? '');
}

/** Renames and TODOs for one element, relative to the template text. */
export function elementEdits(
  el: Compiler.TmplAstElement,
  ctx: TemplateContext,
  /** The column `field` expression of a surrounding column loop (`col.field`), see `ColumnLoops`. */
  columnField?: string,
): void {
  const written = writtenAttributes(el, ctx.text);
  const info: ElementInfo = { name: el.name, attrs: new Set(written.map((w) => w.name)) };
  const notes: string[] = [];
  const rename = (at: number, from: string, to: string, kind: RewriteKind): void => {
    if (ctx.text.slice(at, at + from.length) !== from) return;
    ctx.edits.push({ pos: at, length: from.length, text: to });
    bump(ctx.rewrites, kind);
  };

  const row = elements.find((r) => r.replace === el.name);
  if (row?.todo && (!row.todoWhenTemplate || hasTemplate(el, row.todoWhenTemplate))) {
    notes.push(todoText(row.todo));
  }
  const target = row?.replaceWith ? row : undefined;
  if (target) {
    const open = el.startSourceSpan.start.offset + 1;
    rename(open, el.name, target.replaceWith!, 'elements');
    const end = el.endSourceSpan;
    if (end && end.start.offset !== el.startSourceSpan.start.offset) {
      const closing = end.start.offset + 2;
      if (ctx.text.slice(end.start.offset, closing) === '</')
        rename(closing, el.name, target.replaceWith!, 'elements');
    }
  }

  const bindings: Binding[] = [];
  const present = new Set<string>();
  for (const w of written) {
    const attribute = w.kind === 'output' ? undefined : findAttribute(w.name);
    const match =
      w.kind === 'output' ? findOutput(w.name, info) : (attribute ?? findInput(w.name, info));
    const bare =
      attribute?.columnField &&
      w.kind === 'static' &&
      !(w.node as Compiler.TmplAstTextAttribute).value;
    const bound = bare && !!columnField && !info.attrs.has(attribute.replaceWith!);
    if (match?.todo && !bound) notes.push(todoText(match.todo));
    if (bound) {
      bindColumnField(ctx, w.node, attribute.replaceWith!, columnField);
      present.add(attribute.replaceWith!);
      continue;
    }
    const withEvent = w.kind === 'output' ? findOutput(w.name, info)?.todoWithEvent : undefined;
    if (withEvent && usesEvent(w.node)) notes.push(todoText(withEvent));
    if (match?.replaceWith) {
      if (info.attrs.has(match.replaceWith)) {
        notes.push(
          `\`${w.name}\` was not renamed to \`${match.replaceWith}\` because the element already has \`${match.replaceWith}\`; merge them by hand.`,
        );
      } else {
        rename(
          w.at,
          w.name,
          match.replaceWith,
          w.kind === 'output' ? 'outputs' : attribute ? 'attributes' : 'inputs',
        );
      }
    }
    const renamed = !!match?.replaceWith && !info.attrs.has(match.replaceWith);
    present.add(renamed ? match!.replaceWith! : w.name);
    if (!attribute && !match?.todo) {
      const open = ctx.text.slice(w.node.sourceSpan.start.offset, w.at);
      bindings.push({ kind: w.kind, name: renamed ? match!.replaceWith! : w.name, open });
    }
    if (w.kind !== 'output') {
      const attr = w.node as Compiler.TmplAstTextAttribute | Compiler.TmplAstBoundAttribute;
      const value = valueFor(ctx.text, attr, w.kind === 'static', w.name, info);
      notes.push(...value.notes);
      if (value.rename) rename(value.rename.at, value.rename.from, value.rename.to, 'values');
    }
  }

  const tag = target?.replaceWith ?? el.name;
  const unknown = unknownBindingsNote(tag, bindings, present, info);
  if (unknown) notes.push(unknown);

  if (!ctx.insertTodos) return;
  const insert = todoInsert(ctx.text, el.startSourceSpan.start.offset, notes, ctx.site, ctx.eol);
  if (insert) {
    ctx.edits.push({ pos: insert.pos, length: 0, text: insert.text });
    ctx.todos += insert.count;
  }
}
