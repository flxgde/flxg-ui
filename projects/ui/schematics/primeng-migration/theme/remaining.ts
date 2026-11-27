import * as ts from 'typescript';

/** Names imported from one `primeng/*` declaration, `undefined` when it is a default or namespace import. */
function importedNames(decl: ts.ImportDeclaration): string[] | undefined {
  const clause = decl.importClause;
  if (!clause || clause.name || !clause.namedBindings || !ts.isNamedImports(clause.namedBindings))
    return undefined;
  return clause.namedBindings.elements.map((el) => (el.propertyName ?? el.name).text);
}

/**
 * True when the file still imports something from `primeng` / `primeng/*` that `providePrimeNG`
 * does not need on its own (`providePrimeNG` itself is ignored).
 */
export function hasRemainingPrimeng(source: string): boolean {
  if (!source.includes('primeng')) return false;
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  return sf.statements.filter(ts.isImportDeclaration).some((decl) => {
    const from = ts.isStringLiteral(decl.moduleSpecifier) ? decl.moduleSpecifier.text : '';
    if (from !== 'primeng' && !from.startsWith('primeng/')) return false;
    const names = importedNames(decl);
    return !names || names.some((name) => name !== 'providePrimeNG');
  });
}
