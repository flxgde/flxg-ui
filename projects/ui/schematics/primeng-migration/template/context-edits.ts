import type * as Compiler from '@angular/compiler';
import type { ContextMapping } from '../mapping';
import { bump } from '../report/rewrites';
import { todoInsert } from './todo-comment';
import type { TemplateContext } from './element-edits';
import type { AngularCompiler } from './load-compiler';
import { variableUses } from './variable-uses';
import { usesAttribute } from './uses-attribute';
import { declaredNames } from './declared-names';

const keyOf = (v: Compiler.TmplAstVariable): string => v.value || '$implicit';

/**
 * Renames the PrimeNG context variables of a migrated body template (`let-rowNode` -> `let-row`,
 * `let-rowData="rowData"` -> `let-node="node"`) and their reads inside it; what has no equivalent gets a TODO.
 * Reads are resolved on the expression ASTs (shadowing respected), not by text replacement.
 */
export function contextEdits(
  compiler: AngularCompiler,
  template: Compiler.TmplAstTemplate,
  mapping: ContextMapping,
  ctx: TemplateContext,
): void {
  const notes: string[] = [];
  const { implicit, derived } = mapping;
  const vars = template.variables;
  const declared = new Set(vars.map((v) => v.name));
  const nodeVar = vars.find((v) => keyOf(v) === derived.key);
  const existingNode = vars.find((v) => keyOf(v) === derived.to);
  // PrimeNG's `$implicit` is the row node whatever the variable is called (`let-r`).
  const rename = vars.find((v) => keyOf(v) === '$implicit');
  const nested = declaredNames(compiler, template.children);
  const reads = (name: string) => variableUses(compiler, template.children, new Set([name]));
  const collides = (to: string): boolean =>
    declared.has(to) || nested.has(to) || reads(to).length > 0;
  const replace = (at: number, length: number, text: string): void => {
    ctx.edits.push({ pos: at, length, text });
  };

  for (const v of vars) {
    const todo = mapping.todos[keyOf(v)];
    if (todo) notes.push(todo);
    else if (keyOf(v) !== '$implicit' && ![derived.key, ...mapping.same].includes(keyOf(v)))
      notes.push(
        `\`let-${v.name}="${v.value}"\` has no equivalent in the \`${mapping.directive}\` context (\`$implicit\`, \`node\`, \`level\`, \`expanded\`); migrate it by hand.`,
      );
  }

  if (rename) {
    const from = rename.name;
    const clash = from !== implicit.to && (collides(implicit.to) || !rename.keySpan);
    if (!clash) {
      if (from !== implicit.to) replace(rename.keySpan!.start.offset, from.length, implicit.to);
      for (const use of reads(from)) {
        if (from !== implicit.to)
          replace(
            use.start,
            use.end - use.start,
            use.shorthand ? `${use.name}: ${implicit.to}` : implicit.to,
          );
        const member = use.member && implicit.members[use.member];
        if (member) notes.push(member);
      }
      if (from !== implicit.to) bump(ctx.rewrites, 'contexts');
    } else {
      notes.push(
        `\`${from}\` was not renamed to \`${implicit.to}\` because \`${implicit.to}\` is already used in this template; rename it by hand.`,
      );
    }
  }

  if (nodeVar) {
    const target = existingNode?.name ?? derived.to;
    if (existingNode ? nested.has(target) : collides(derived.to)) {
      notes.push(
        `\`${nodeVar.name}\` (\`${derived.key}\`) was not replaced by \`${target}${derived.suffix}\` because \`${target}\` is already used in this template; use \`${implicit.to}.${derived.to}${derived.suffix}\` by hand.`,
      );
    } else {
      const text = ctx.text;
      const start = nodeVar.sourceSpan.start.offset;
      const length = nodeVar.sourceSpan.end.offset - start;
      if (existingNode) {
        const lead = /[ \t\r\n]*$/.exec(text.slice(0, start))![0].length;
        replace(start - lead, length + lead, '');
      } else {
        replace(start, length, `let-${derived.to}="${derived.to}"`);
      }
      for (const use of reads(nodeVar.name)) {
        const value = target + derived.suffix;
        replace(use.start, use.end - use.start, use.shorthand ? `${use.name}: ${value}` : value);
      }
      bump(ctx.rewrites, 'contexts');
    }
  }

  if (usesAttribute(compiler, template.children, mapping.rowDirectives.names))
    notes.push(mapping.rowDirectives.todo);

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
