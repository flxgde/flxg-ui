import * as ts from 'typescript';
import { todoEdit, type Edit } from './edit';

/** `import * as P from 'primeng/…'`, `export * from` and `export { X } from` cannot be rewritten: they get a TODO. */
export function unsupportedEdits(sf: ts.SourceFile, edits: Edit[]): number {
  let todos = 0;
  for (const node of sf.statements) {
    const from =
      ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
        ? node.moduleSpecifier
        : undefined;
    if (!from || !ts.isStringLiteral(from) || !from.text.startsWith('primeng/')) continue;
    if (from.text === 'primeng/config') continue;
    const namespace =
      ts.isImportDeclaration(node) && node.importClause?.namedBindings
        ? ts.isNamespaceImport(node.importClause.namedBindings)
        : false;
    if (!namespace && !ts.isExportDeclaration(node)) continue;
    const text = `\`${node.getText().split(/\r?\n/)[0]}\` cannot be migrated automatically, migrate it by hand (docs/MIGRATION.md).`;
    todos += todoEdit(sf.text, node.getStart(), [text], edits);
  }
  return todos;
}
