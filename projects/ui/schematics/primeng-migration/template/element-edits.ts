import type * as Compiler from '@angular/compiler';
import { elements } from '../mapping';
import type { Edit } from '../ts/edit';
import { findAttribute, findInput, findOutput, todoText, type ElementInfo } from './match';
import { valueFor } from './value-edits';
import { todoInsert, type TemplateSite } from './todo-comment';
import { unknownBindingsNote, type Binding } from './unknown-bindings';
import { bump, type RewriteKind, type Rewrites } from '../report/rewrites';

type Attr =
  Compiler.TmplAstTextAttribute | Compiler.TmplAstBoundAttribute | Compiler.TmplAstBoundEvent;

/** One written attribute: name as in the source (without `[`, `(`, `[(`) and where it starts. */
interface Written {
  node: Attr;
  kind: 'static' | 'input' | 'output';
  name: string;
  at: number;
}

export interface TemplateContext {
  text: string;
  site: TemplateSite;
  eol: string;
  insertTodos: boolean;
  edits: Edit[];
  rewrites: Rewrites;
  todos: number;
}

const NAME = /^(\[\(|\[|\()?([^\s=[\]()]+)/;

/** The written attributes of an element; `[(x)]` yields one entry (input and event share a span). */
function writtenAttributes(el: Compiler.TmplAstElement, text: string): Written[] {
  const result: Written[] = [];
  const seen = new Set<number>();
  const add = (node: Attr, kind: Written['kind']): void => {
    const start = node.sourceSpan.start.offset;
    if (seen.has(start)) return;
    seen.add(start);
    const match = NAME.exec(text.slice(start, node.sourceSpan.end.offset));
    if (match) result.push({ node, kind, name: match[2], at: start + (match[1]?.length ?? 0) });
  };
  el.attributes.forEach((a) => add(a, 'static'));
  el.inputs.forEach((a) => add(a, 'input'));
  el.outputs.forEach((a) => add(a, 'output'));
  return result;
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
export function elementEdits(el: Compiler.TmplAstElement, ctx: TemplateContext): void {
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
    if (match?.todo) notes.push(todoText(match.todo));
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
