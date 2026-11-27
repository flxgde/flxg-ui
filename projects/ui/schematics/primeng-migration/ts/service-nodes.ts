import * as ts from 'typescript';

type Wrapper =
  | ts.ParenthesizedExpression
  | ts.NonNullExpression
  | ts.AsExpression
  | ts.TypeAssertion
  | ts.SatisfiesExpression;

const isWrapper = (node: ts.Node): node is Wrapper =>
  ts.isParenthesizedExpression(node) ||
  ts.isNonNullExpression(node) ||
  ts.isAsExpression(node) ||
  ts.isTypeAssertionExpression(node) ||
  ts.isSatisfiesExpression(node);

export function unwrap(node: ts.Expression): ts.Expression {
  while (isWrapper(node)) node = node.expression;
  return node;
}

export const calleeName = (call: ts.CallExpression): string | undefined =>
  ts.isIdentifier(call.expression) ? call.expression.text : undefined;

/** The declaration a type reference or `inject()` call belongs to, seen through unions and wrappers. */
export function holderOf(node: ts.Node): ts.Node {
  let current = node.parent;
  while (ts.isUnionTypeNode(current) || ts.isParenthesizedTypeNode(current) || isWrapper(current))
    current = current.parent;
  return current;
}

/**
 * `providers: [Service]` or `providers: [{ provide: Service, ... }]`: the node the TODO goes above
 * (the property resp. the object) and the property name.
 */
export function providerEntry(node: ts.Identifier): { at: ts.Node; property: string } | undefined {
  let entry: ts.Node = node;
  const parent = node.parent;
  if (
    ts.isPropertyAssignment(parent) &&
    parent.initializer === node &&
    ts.isIdentifier(parent.name) &&
    parent.name.text === 'provide'
  )
    entry = parent.parent;
  const array = entry.parent;
  const prop = array.parent;
  if (
    !ts.isArrayLiteralExpression(array) ||
    !ts.isPropertyAssignment(prop) ||
    !ts.isIdentifier(prop.name) ||
    (entry !== node && !ts.isObjectLiteralExpression(entry))
  )
    return undefined;
  const property = prop.name.text;
  return property === 'providers' || property === 'viewProviders'
    ? { at: entry === node ? prop : entry, property }
    : undefined;
}
