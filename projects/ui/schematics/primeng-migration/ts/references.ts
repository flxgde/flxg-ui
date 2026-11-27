import * as ts from 'typescript';
import type { RefContext } from './lookup';

export interface Ref {
  node: ts.Identifier;
  ctx: RefContext;
  /** Set when the identifier is a direct element of a decorator `imports` / `exports` array. */
  array?: ts.ArrayLiteralExpression;
  /** `{ TagModule }`: the name is also the property name. */
  shorthand?: boolean;
  /** Local `export { TableModule }`. */
  exported?: boolean;
}

/** The identifier of `export { X }` that points at a local binding (not `export { X } from`, not the alias). */
function isLocalExport(id: ts.Identifier): boolean {
  const p = id.parent;
  return (
    ts.isExportSpecifier(p) && (p.propertyName ?? p.name) === id && !p.parent.parent.moduleSpecifier
  );
}

function isReference(id: ts.Identifier): boolean {
  const p = id.parent;
  if (ts.isPropertyAccessExpression(p)) return p.name !== id;
  if (ts.isQualifiedName(p)) return p.right !== id;
  if (ts.isShorthandPropertyAssignment(p)) return p.name === id;
  if (ts.isExportSpecifier(p)) return isLocalExport(id);
  if (ts.isImportSpecifier(p)) return false;
  if ('name' in p && (p as { name?: ts.Node }).name === id) return false;
  return true;
}

/** `imports` / `exports` array of an `@Component` / `@NgModule` object literal, if `array` is one. */
function decoratorKind(array: ts.ArrayLiteralExpression): RefContext {
  const prop = array.parent;
  if (!ts.isPropertyAssignment(prop) || !ts.isIdentifier(prop.name)) return 'other';
  if (prop.name.text !== 'imports' && prop.name.text !== 'exports') return 'other';
  const call = prop.parent.parent;
  if (!ts.isCallExpression(call) || !ts.isIdentifier(call.expression)) return 'other';
  if (call.expression.text === 'NgModule') return 'ngmodule';
  return call.expression.text === 'Component' && prop.name.text === 'imports'
    ? 'standalone'
    : 'other';
}

/** A checker for the single file, without module resolution: imports stay unresolved aliases. */
export function createChecker(sf: ts.SourceFile): ts.TypeChecker {
  const options: ts.CompilerOptions = { noResolve: true, noLib: true, types: [] };
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === sf.fileName ? sf : undefined),
    getDefaultLibFileName: () => 'lib.d.ts',
    writeFile: () => undefined,
    getCurrentDirectory: () => '',
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
    fileExists: (name) => name === sf.fileName,
    readFile: () => undefined,
  };
  return ts.createProgram({ rootNames: [sf.fileName], options, host }).getTypeChecker();
}

const ALL_MEANINGS =
  ts.SymbolFlags.Value | ts.SymbolFlags.Type | ts.SymbolFlags.Namespace | ts.SymbolFlags.Alias;

/** All value / type references to the given import specifiers, outside import declarations. Shadowing locals are skipped. */
export function collectRefs(sf: ts.SourceFile, specs: ts.ImportSpecifier[]): Map<string, Ref[]> {
  const checker = createChecker(sf);
  const symbols = new Map<string, ts.Symbol | undefined>(
    specs.map((spec) => [spec.name.text, checker.getSymbolAtLocation(spec.name)]),
  );
  const refs = new Map<string, Ref[]>();
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isIdentifier(node) && symbols.has(node.text) && isReference(node)) {
      const bound = checker.getSymbolsInScope(node, ALL_MEANINGS).find((s) => s.name === node.text);
      if (bound && bound === symbols.get(node.text)) {
        const parent = node.parent;
        const kind = ts.isArrayLiteralExpression(parent) ? decoratorKind(parent) : 'other';
        const ref: Ref = { node, ctx: kind };
        if (kind !== 'other') ref.array = parent as ts.ArrayLiteralExpression;
        if (ts.isShorthandPropertyAssignment(parent)) ref.shorthand = true;
        if (isLocalExport(node)) ref.exported = true;
        refs.set(node.text, [...(refs.get(node.text) ?? []), ref]);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return refs;
}
