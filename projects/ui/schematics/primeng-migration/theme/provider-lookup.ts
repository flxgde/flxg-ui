import * as ts from 'typescript';
import type { Edit } from '../ts/edit';

const FX = '@flxgde/ui';

export function importsOf(
  sf: ts.SourceFile,
  from: (text: string) => boolean,
): ts.ImportDeclaration[] {
  return sf.statements
    .filter(ts.isImportDeclaration)
    .filter((d) => ts.isStringLiteral(d.moduleSpecifier) && from(d.moduleSpecifier.text));
}

export function findCalls(sf: ts.SourceFile, name: string): ts.CallExpression[] {
  const calls: ts.CallExpression[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === name
    )
      calls.push(node);
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return calls;
}

/** Local name of `providePrimeNG` imported from `primeng/config`, with its import declaration. */
export function localName(
  configs: ts.ImportDeclaration[],
): { name: string; decl: ts.ImportDeclaration } | undefined {
  for (const decl of configs) {
    const bindings = decl.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    const spec = bindings.elements.find(
      (el) => (el.propertyName ?? el.name).text === 'providePrimeNG',
    );
    if (spec) return { name: spec.name.text, decl };
  }
  return undefined;
}

export function optionKeys(call: ts.CallExpression): string[] {
  const arg = call.arguments[0];
  if (!arg || !ts.isObjectLiteralExpression(arg)) return arg ? ['…'] : [];
  return arg.properties.map((p) => (p.name ? p.name.getText() : '…'));
}

/** `provideFxUi` import: merged into an existing `@flxgde/ui` import, otherwise `fallback` places a new one. */
export function fxImport(sf: ts.SourceFile, edits: Edit[], fallback: (text: string) => void): void {
  const fx = importsOf(sf, (t) => t === FX).filter(
    (d) =>
      !d.importClause?.isTypeOnly &&
      d.importClause?.namedBindings &&
      ts.isNamedImports(d.importClause.namedBindings),
  );
  const elements = fx.flatMap((d) => [
    ...(d.importClause!.namedBindings as ts.NamedImports).elements,
  ]);
  if (elements.some((el) => (el.propertyName ?? el.name).text === 'provideFxUi')) return;
  if (elements.length) {
    edits.push({ pos: elements[elements.length - 1].getEnd(), length: 0, text: ', provideFxUi' });
    return;
  }
  const config = importsOf(sf, (t) => t === 'primeng/config')[0];
  const quote = config.moduleSpecifier.getText()[0];
  const semi = sf.text[config.getEnd() - 1] === ';' ? ';' : '';
  fallback(`import { provideFxUi } from ${quote}${FX}${quote}${semi}`);
}

/** Identifiers `name` that are neither the callee of a call nor part of an import. */
export function plainReferences(sf: ts.SourceFile, name: string): ts.Identifier[] {
  const found: ts.Identifier[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isIdentifier(node) && node.text === name) {
      const p = node.parent;
      const callee = ts.isCallExpression(p) && p.expression === node;
      const member = ts.isPropertyAccessExpression(p) && p.name === node;
      const key = ts.isPropertyAssignment(p) && p.name === node;
      if (!callee && !member && !key) found.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}
