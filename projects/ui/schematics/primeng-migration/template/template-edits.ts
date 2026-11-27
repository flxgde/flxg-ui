import type * as Compiler from '@angular/compiler';
import type { TemplateMapping } from '../mapping';
import { todoInsert } from './todo-comment';
import type { TemplateContext } from './element-edits';
import { bump } from '../report/rewrites';
import { isHost, knownNames, nearestHost, rowOf, type Frame } from './frames';

/**
 * Answers whether a `#name` is referenced by an expression of the template or a component query; templates with a
 * same-named `let-name` variable do not count (the variable shadows the reference there).
 */
export type IsReferenced = (name: string) => boolean;

interface Found {
  row?: TemplateMapping;
  name: string;
  /** `pTemplate="x"` or a plain `#x`. */
  form: 'attribute' | 'reference';
  span: Compiler.ParseSourceSpan;
}

const I18N_NOTE =
  'This template has `i18n`; converting it would change the message id. Migrate it by hand (docs/MIGRATION.md).';

/** The mapped template name of an `<ng-template>`: `pTemplate="x"` first, then a plain `#x`. */
function find(template: Compiler.TmplAstTemplate, host: string | undefined): Found | undefined {
  const attr = template.attributes.find((a) => a.name === 'pTemplate');
  if (attr) {
    const row = host ? rowOf(host, attr.value) : undefined;
    return { row, name: attr.value, form: 'attribute', span: attr.sourceSpan };
  }
  const refs = template.references.filter((ref) => ref.value === '');
  for (const ref of refs) {
    const row = host ? rowOf(host, ref.name) : undefined;
    if (row) return { row, name: ref.name, form: 'reference', span: ref.sourceSpan };
  }
  // Same TODO as for an unmapped `pTemplate="x"`: only names PrimeNG hosts know.
  const ref = refs.find((r) => knownNames.has(r.name));
  return ref && { name: ref.name, form: 'reference', span: ref.sourceSpan };
}

/**
 * `<ng-template pTemplate="x">` / `#x` directly inside a PrimeNG host: gets our template directive
 * (`directive`), or becomes a `<div>` with it (`container`). Everything that cannot be converted
 * safely (unknown names, referenced `#x`, i18n, repeated names, wrapped) gets a TODO. Returns the directive
 * that was put on the template in this run.
 */
export function templateEdits(
  template: Compiler.TmplAstTemplate,
  frames: Frame[],
  ctx: TemplateContext,
  isReferenced: IsReferenced,
): string | undefined {
  if (template.tagName !== 'ng-template') return undefined;
  const parent = frames.at(-1);
  const direct = isHost(parent) ? parent : undefined;
  const host = direct ?? nearestHost(frames);
  const found = find(template, host?.name);
  if (!host || !found) return undefined;
  const start = template.startSourceSpan.start.offset;
  const notes: string[] = [];
  let converted: string | undefined;
  const edit = (pos: number, length: number, text: string): void => {
    ctx.edits.push({ pos, length, text });
  };
  if (!direct) {
    if (found.form === 'reference' && !found.row) return undefined;
    notes.push(
      `\`${found.name}\` of \`${host.name}\` is not a direct child of it; move it into the host and migrate it by hand (docs/MIGRATION.md).`,
    );
  } else if (template.i18n !== undefined || template.attributes.some((a) => a.name === 'i18n')) {
    notes.push(I18N_NOTE);
  } else if (!found.row) {
    notes.push(
      `The template \`${found.name}\` of \`${direct.name}\` has no equivalent; see docs/MIGRATION.md and migrate it by hand.`,
    );
  } else if (found.form === 'reference' && isReferenced(found.name)) {
    notes.push(
      `\`#${found.name}\` is referenced elsewhere (expression or view/content query), so it was not converted; use \`${found.row.replaceWith}\` and update the references by hand.`,
    );
  } else if (direct.converted.has(found.row.replace)) {
    notes.push(
      `\`${direct.name}\` already has a \`${found.name}\` template; only the first was converted, merge this one by hand.`,
    );
  } else if (found.row.kind === 'directive') {
    edit(
      found.span.start.offset,
      found.span.end.offset - found.span.start.offset,
      found.row.replaceWith,
    );
    bump(ctx.rewrites, 'templates');
    direct.converted.add(found.row.replace);
    converted = found.row.replaceWith;
  } else {
    const end = template.endSourceSpan;
    const closeAt = end && end.start.offset !== start ? end.start.offset + 2 : -1;
    if (template.variables.length > 0 || closeAt < 0) {
      notes.push(
        `Replace this template by \`<div ${found.row.replaceWith}>\` by hand: ${template.variables.length > 0 ? 'it declares `let-` variables' : 'it has no closing tag'}.`,
      );
    } else {
      edit(
        found.span.start.offset,
        found.span.end.offset - found.span.start.offset,
        found.row.replaceWith,
      );
      edit(start + 1, 'ng-template'.length, 'div');
      edit(closeAt, 'ng-template'.length, 'div');
      bump(ctx.rewrites, 'templates');
      direct.converted.add(found.row.replace);
    }
  }
  addTodos(ctx, start, notes);
  return converted;
}

/** `pTemplate="x"` on an element that is not an `<ng-template>` inside a PrimeNG host cannot work. */
export function elementTemplateTodo(
  el: Compiler.TmplAstElement,
  frames: Frame[],
  ctx: TemplateContext,
): void {
  const attr = el.attributes.find((a) => a.name === 'pTemplate');
  const host = nearestHost(frames);
  if (!attr || !host) return;
  addTodos(ctx, el.startSourceSpan.start.offset, [
    `\`pTemplate="${attr.value}"\` only works on an \`<ng-template>\` directly inside \`${host.name}\`; migrate it by hand (docs/MIGRATION.md).`,
  ]);
}

function addTodos(ctx: TemplateContext, pos: number, notes: string[]): void {
  if (!ctx.insertTodos) return;
  const insert = todoInsert(ctx.text, pos, notes, ctx.site, ctx.eol);
  if (insert) {
    ctx.edits.push({ pos: insert.pos, length: 0, text: insert.text });
    ctx.todos += insert.count;
  }
}
