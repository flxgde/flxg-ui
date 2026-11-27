import * as ts from 'typescript';
import { migrateTemplate, parseErrorTodo } from '../template/migrate-template';
import type { AngularCompiler } from '../template/load-compiler';
import { todoEdit } from './edit';
import { todoAnchor } from './todo-anchor';
import { inlineTemplates } from './inline-templates';
import { componentQueries } from './queried-refs';
import { mergeRewrites } from '../report/rewrites';
import type { TsMigrationResult } from './migrate-ts';

const NOT_MIGRATED = {
  escapes: 'This inline template contains escape sequences',
  substitutions: 'This inline template contains `${}` substitutions',
};

/** Edits for the inline `template:` strings of one `.ts` file (positions in the TS file). */
export function migrateInlineTemplates(
  source: string,
  compiler: AngularCompiler,
  insertTodos: boolean,
): TsMigrationResult {
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const result: TsMigrationResult = { edits: [], rewrites: {}, todos: 0, warnings: [] };
  const queried = componentQueries(source).refs;
  for (const template of inlineTemplates(sf)) {
    if (!template.migratable) {
      if (/<p-/.test(template.text))
        result.warnings.push(
          `inline template skipped (${NOT_MIGRATED[template.reason!].toLowerCase()}).`,
        );
      if (insertTodos && /<p-/.test(template.text)) {
        result.todos += todoEdit(
          source,
          todoAnchor(template.property),
          [
            `${NOT_MIGRATED[template.reason!]} and was not migrated; migrate it by hand (docs/MIGRATION.md).`,
          ],
          result.edits,
        );
      }
      continue;
    }
    const inner = migrateTemplate(compiler, template.text, template.site, insertTodos, queried);
    if (inner.parseError && insertTodos && /<p-/.test(template.text)) {
      result.todos += todoEdit(
        source,
        todoAnchor(template.property),
        [parseErrorTodo(inner.parseError)],
        result.edits,
      );
    }
    if (inner.parseError && /<p-/.test(template.text))
      result.warnings.push(`inline template: syntax error: ${inner.parseError}`);
    for (const edit of inner.edits) result.edits.push({ ...edit, pos: edit.pos + template.offset });
    mergeRewrites(result.rewrites, inner.rewrites);
    result.todos += inner.todos;
  }
  return result;
}
