import * as ts from 'typescript';
import { eolOf, type Edit } from '../ts/edit';

const PRESET = /^@(primeuix|primeng)\/themes(\/|$)/;

/** Local names a `@primeuix/themes/*` / `@primeng/themes/*` import declares. */
function localNames(decl: ts.ImportDeclaration): string[] {
  const clause = decl.importClause;
  if (!clause) return [];
  const names = clause.name ? [clause.name.text] : [];
  const bindings = clause.namedBindings;
  if (bindings && ts.isNamespaceImport(bindings)) names.push(bindings.name.text);
  else if (bindings) names.push(...bindings.elements.map((el) => el.name.text));
  return names;
}

function usedOutside(sf: ts.SourceFile, name: string, ignored: ts.Node[]): boolean {
  const visit = (node: ts.Node): boolean => {
    if (ts.isImportDeclaration(node) || ignored.includes(node)) return false;
    if (ts.isIdentifier(node) && node.text === name) return true;
    return ts.forEachChild(node, visit) ?? false;
  };
  return visit(sf);
}

/**
 * Removes the theme preset imports whose names are used nowhere except in `removed` (the replaced
 * `providePrimeNG(...)` calls). Returns the import paths that went away (for the TODO).
 */
export function removePresetImports(
  sf: ts.SourceFile,
  removed: ts.Node[],
  edits: Edit[],
): string[] {
  const eol = eolOf(sf.text);
  const gone: string[] = [];
  for (const decl of sf.statements.filter(ts.isImportDeclaration)) {
    const from = ts.isStringLiteral(decl.moduleSpecifier) ? decl.moduleSpecifier.text : '';
    if (!PRESET.test(from) || decl.importClause?.isTypeOnly) continue;
    if (localNames(decl).some((name) => usedOutside(sf, name, removed))) continue;
    const end = decl.getEnd();
    const trail = sf.text.startsWith(eol, end) ? eol.length : 0;
    edits.push({ pos: decl.getStart(), length: end - decl.getStart() + trail, text: '' });
    gone.push(from);
  }
  return gone;
}
