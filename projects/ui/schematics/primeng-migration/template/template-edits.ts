import type * as Compiler from '@angular/compiler';
import { templateMappings } from '../mapping';
import type { TemplateMapping } from '../mapping';
import { todoInsert } from './todo-comment';
import type { TemplateContext } from './element-edits';

const hosts = new Set(templateMappings.flatMap((row) => row.hosts));

/** The mapped template name of an `<ng-template>`: `pTemplate="x"` first, then a plain `#x`. */
function find(
  template: Compiler.TmplAstTemplate,
  host: string,
): { row?: TemplateMapping; name?: string; span: Compiler.ParseSourceSpan } | undefined {
  const rowOf = (name: string) =>
    templateMappings.find((row) => row.hosts.includes(host) && row.replace === name);
  const attr = template.attributes.find((a) => a.name === 'pTemplate');
  if (attr) return { row: rowOf(attr.value), name: attr.value, span: attr.sourceSpan };
  for (const ref of template.references) {
    const row = ref.value === '' ? rowOf(ref.name) : undefined;
    if (row) return { row, span: ref.sourceSpan };
  }
  return undefined;
}

/**
 * `<ng-template pTemplate="x">` / `#x` directly inside a PrimeNG host: gets our template directive
 * (`directive`), or becomes a `<div>` with it (`container`). Unknown `pTemplate` names get a TODO.
 */
export function templateEdits(
  template: Compiler.TmplAstTemplate,
  host: string | undefined,
  ctx: TemplateContext,
): void {
  if (!host || template.tagName !== 'ng-template' || !hosts.has(host)) return;
  if (template.attributes.some((a) => a.name === 'i18n')) return;
  const found = find(template, host);
  if (!found) return;
  const start = template.startSourceSpan.start.offset;
  const notes: string[] = [];
  const edit = (pos: number, length: number, text: string): void => {
    ctx.edits.push({ pos, length, text });
    ctx.rewrites++;
  };

  if (!found.row) {
    notes.push(
      `The template \`${found.name}\` of \`${host}\` has no equivalent; see docs/MIGRATION.md and migrate it by hand.`,
    );
  } else if (found.row.kind === 'directive') {
    edit(
      found.span.start.offset,
      found.span.end.offset - found.span.start.offset,
      found.row.replaceWith,
    );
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
    }
  }
  if (!ctx.insertTodos) return;
  const insert = todoInsert(ctx.text, start, notes, ctx.site, ctx.eol);
  if (insert) {
    ctx.edits.push({ pos: insert.pos, length: 0, text: insert.text });
    ctx.todos += insert.count;
  }
}
