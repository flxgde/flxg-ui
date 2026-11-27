import * as ts from 'typescript';

const QUERIES = new Set([
  'viewChild',
  'viewChildren',
  'contentChild',
  'contentChildren',
  'ViewChild',
  'ViewChildren',
  'ContentChild',
  'ContentChildren',
]);

export interface ComponentQueries {
  /** String selectors of `viewChild('x')` / `@ViewChild('x')` & co. (template reference names). */
  refs: Set<string>;
  /** The `templateUrl` values of the components in the file. */
  templateUrls: string[];
}

/** Reference names a component queries by string, and where its external templates are. */
export function componentQueries(source: string): ComponentQueries {
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const result: ComponentQueries = { refs: new Set(), templateUrls: [] };
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const callee = ts.isPropertyAccessExpression(node.expression)
        ? node.expression.name
        : node.expression;
      const arg = node.arguments[0];
      if (
        ts.isIdentifier(callee) &&
        QUERIES.has(callee.text) &&
        arg &&
        ts.isStringLiteralLike(arg)
      ) {
        result.refs.add(arg.text);
      }
    }
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'templateUrl' &&
      ts.isStringLiteralLike(node.initializer)
    ) {
      result.templateUrls.push(node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return result;
}
