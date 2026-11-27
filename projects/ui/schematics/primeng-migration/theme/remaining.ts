import * as ts from 'typescript';

/** Names imported from one `primeng/*` declaration, `undefined` when it is a default or namespace import. */
function importedNames(decl: ts.ImportDeclaration): string[] | undefined {
  const clause = decl.importClause;
  if (!clause || clause.name || !clause.namedBindings || !ts.isNamedImports(clause.namedBindings))
    return undefined;
  return clause.namedBindings.elements.map((el) => (el.propertyName ?? el.name).text);
}

const isPrimeng = (from: string): boolean => from === 'primeng' || from.startsWith('primeng/');

/**
 * True when the file still pulls something from `primeng` / `primeng/*` that `providePrimeNG` does not
 * need on its own: an import (`providePrimeNG` itself is ignored), an `export … from` or a dynamic `import()`.
 */
export function hasRemainingPrimeng(source: string): boolean {
  if (!source.includes('primeng')) return false;
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const specifier = (node: ts.Expression | undefined): string =>
    node && ts.isStringLiteralLike(node) ? node.text : '';
  const found = (node: ts.Node): boolean => {
    if (ts.isImportDeclaration(node)) {
      if (!isPrimeng(specifier(node.moduleSpecifier))) return false;
      const names = importedNames(node);
      return !names || names.some((name) => name !== 'providePrimeNG');
    }
    if (ts.isExportDeclaration(node)) return isPrimeng(specifier(node.moduleSpecifier));
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword)
      return isPrimeng(specifier(node.arguments[0]));
    return ts.forEachChild(node, found) ?? false;
  };
  return found(sf);
}
