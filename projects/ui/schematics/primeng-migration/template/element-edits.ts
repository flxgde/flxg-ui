import type * as Compiler from '@angular/compiler';
import { elements } from '../mapping';
import type { Edit } from '../ts/edit';
import {
  applies,
  findAttribute,
  findInput,
  findOutput,
  findValue,
  todoText,
  type ElementInfo,
} from './match';
import { todoInsert, type TemplateSite } from './todo-comment';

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
  rewrites: number;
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

/** Renames and TODOs for one element, relative to the template text. */
export function elementEdits(el: Compiler.TmplAstElement, ctx: TemplateContext): void {
  const written = writtenAttributes(el, ctx.text);
  const info: ElementInfo = { name: el.name, attrs: new Set(written.map((w) => w.name)) };
  const notes: string[] = [];
  const rename = (at: number, from: string, to: string): void => {
    if (ctx.text.slice(at, at + from.length) !== from) return;
    ctx.edits.push({ pos: at, length: from.length, text: to });
    ctx.rewrites++;
  };

  const target = elements.find((row) => row.replace === el.name && row.replaceWith);
  if (target) {
    const open = el.startSourceSpan.start.offset + 1;
    rename(open, el.name, target.replaceWith!);
    const end = el.endSourceSpan;
    if (end && end.start.offset !== el.startSourceSpan.start.offset) {
      const closing = end.start.offset + 2;
      if (ctx.text.slice(end.start.offset, closing) === '</')
        rename(closing, el.name, target.replaceWith!);
    }
  }

  for (const w of written) {
    const row =
      w.kind === 'output'
        ? findOutput(w.name, info)
        : (findAttribute(w.name) ?? findInput(w.name, info));
    if (row?.todo) notes.push(todoText(row.todo));
    if (row?.replaceWith) {
      if (info.attrs.has(row.replaceWith)) {
        notes.push(
          `\`${w.name}\` was not renamed to \`${row.replaceWith}\` because the element already has \`${row.replaceWith}\`; merge them by hand.`,
        );
      } else {
        rename(w.at, w.name, row.replaceWith);
      }
    }
    const attr = w.node as Compiler.TmplAstTextAttribute;
    const span = w.kind === 'static' ? attr.valueSpan : undefined;
    if (span) {
      const value = findValue(w.name, attr.value, info);
      if (value?.todo) notes.push(todoText(value.todo));
      if (value?.replaceWith && applies(value.limitedTo, info)) {
        rename(span.start.offset, attr.value, value.replaceWith);
      }
    }
  }

  if (!ctx.insertTodos) return;
  const insert = todoInsert(ctx.text, el.startSourceSpan.start.offset, notes, ctx.site, ctx.eol);
  if (insert) {
    ctx.edits.push({ pos: insert.pos, length: 0, text: insert.text });
    ctx.todos += insert.count;
  }
}
