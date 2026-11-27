import * as ts from 'typescript';
import type { RefContext } from './lookup';

export interface Ref {
  node: ts.Identifier;
  ctx: RefContext;
  /** Set when the identifier is a direct element of a decorator `imports` / `exports` array. */
  array?: ts.ArrayLiteralExpression;
}

function isReference(id: ts.Identifier): boolean {
  const p = id.parent;
  if (ts.isPropertyAccessExpression(p)) return p.name !== id;
  if (ts.isQualifiedName(p)) return p.right !== id;
  if (ts.isShorthandPropertyAssignment(p) || ts.isImportSpecifier(p) || ts.isExportSpecifier(p)) {
    return false;
  }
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

/** All value / type references to the given local names, outside import declarations. */
export function collectRefs(sf: ts.SourceFile, locals: Set<string>): Map<string, Ref[]> {
  const refs = new Map<string, Ref[]>();
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isIdentifier(node) && locals.has(node.text) && isReference(node)) {
      const parent = node.parent;
      const kind = ts.isArrayLiteralExpression(parent) ? decoratorKind(parent) : 'other';
      const ref: Ref = { node, ctx: kind };
      if (kind !== 'other') ref.array = parent as ts.ArrayLiteralExpression;
      refs.set(node.text, [...(refs.get(node.text) ?? []), ref]);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return refs;
}
