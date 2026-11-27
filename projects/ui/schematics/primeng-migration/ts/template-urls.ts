import * as ts from 'typescript';
import { todoEdit, type Edit } from './edit';
import { todoAnchor } from './todo-anchor';

const URL_TODO =
  'This `templateUrl` points outside the migrated path or is not an .html file; migrate that template by hand (docs/MIGRATION.md).';

export interface TemplateUrlResult {
  edits: Edit[];
  todos: number;
  /** The `templateUrl` values that were not migrated. */
  skipped: string[];
}

/** TODOs above `templateUrl` properties whose file is not among the migrated files. */
export function templateUrlTodos(
  source: string,
  isMigrated: (url: string) => boolean,
  insertTodos: boolean,
): TemplateUrlResult {
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const result: TemplateUrlResult = { edits: [], todos: 0, skipped: [] };
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'templateUrl' &&
      ts.isStringLiteralLike(node.initializer) &&
      !isMigrated(node.initializer.text)
    ) {
      result.skipped.push(node.initializer.text);
      if (insertTodos) result.todos += todoEdit(source, todoAnchor(node), [URL_TODO], result.edits);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return result;
}
