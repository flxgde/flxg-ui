import * as ts from 'typescript';
import { todoEdit, type Edit } from './edit';
import type { PrimengSpec } from './imports';
import { createChecker, type Ref } from './references';
import { SERVICES, anchorOf, todoText } from './service-table';

function unwrap(node: ts.Expression): ts.Expression {
  while (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node)) node = node.expression;
  return node;
}

const calleeName = (call: ts.CallExpression): string | undefined =>
  ts.isIdentifier(call.expression) ? call.expression.text : undefined;

/**
 * TODOs for the PrimeNG services that stay in the code (`MessageService` & co.): above each
 * injection (constructor parameter, `inject()`, `@Inject`), each call of a mapped method and each
 * `providers` entry. Receivers are resolved with the single-file type checker; the code is unchanged.
 */
export function serviceTodos(
  sf: ts.SourceFile,
  specs: PrimengSpec[],
  refs: Map<string, Ref[]>,
  edits: Edit[],
): number {
  const keys = new Map<string, string>();
  for (const spec of specs) {
    const key = spec.target && 'symbol' in spec.target ? spec.target.symbol.todo : undefined;
    if (key && SERVICES[key]) keys.set(spec.local, key);
  }
  if (keys.size === 0) return 0;

  /** Where the TODOs go (by line start) and which texts. */
  const notes = new Map<number, { pos: number; texts: string[] }>();
  const note = (at: ts.Node, text: string): void => {
    const pos = at.getStart();
    const line = sf.text.lastIndexOf('\n', pos - 1) + 1;
    const entry = notes.get(line) ?? { pos, texts: [] };
    entry.texts.push(text);
    notes.set(line, entry);
  };
  /** Declarations (parameter, property, variable) that hold a service, and the service key. */
  const holders = new Map<ts.Node, string>();

  for (const [local, key] of keys) {
    const service = SERVICES[key];
    for (const { node } of refs.get(local) ?? []) {
      const parent = node.parent;
      if (ts.isTypeReferenceNode(parent)) {
        const decl = parent.parent;
        if (
          ts.isParameter(decl) ||
          ts.isPropertyDeclaration(decl) ||
          ts.isVariableDeclaration(decl)
        ) {
          holders.set(decl, key);
          if (ts.isParameter(decl) && ts.isConstructorDeclaration(decl.parent))
            note(decl, todoText(service.id));
        }
      } else if (ts.isCallExpression(parent) && parent.arguments[0] === node) {
        const name = calleeName(parent);
        if (name === 'inject') {
          const decl = parent.parent;
          if (ts.isPropertyDeclaration(decl) || ts.isVariableDeclaration(decl))
            holders.set(decl, key);
          note(anchorOf(parent), todoText(service.id));
        } else if (name === 'Inject' && ts.isDecorator(parent.parent)) {
          const decl = parent.parent.parent;
          holders.set(decl, key);
          if (!ts.isParameter(decl) || ts.isConstructorDeclaration(decl.parent))
            note(decl, todoText(service.id));
        }
      } else if (ts.isArrayLiteralExpression(parent) && service.provided) {
        const prop = parent.parent;
        if (
          ts.isPropertyAssignment(prop) &&
          ts.isIdentifier(prop.name) &&
          (prop.name.text === 'providers' || prop.name.text === 'viewProviders')
        ) {
          note(
            prop,
            `\`${local}\` is not needed in \`${prop.name.text}\`: \`${service.provided}\` is \`providedIn: 'root'\`, remove the entry.`,
          );
        }
      }
    }
  }

  const checker = createChecker(sf);
  const serviceOf = (receiver: ts.Expression): string | undefined => {
    const expr = unwrap(receiver);
    if (ts.isCallExpression(expr) && calleeName(expr) === 'inject') {
      const arg = expr.arguments[0];
      return arg && ts.isIdentifier(arg) ? keys.get(arg.text) : undefined;
    }
    const name = ts.isPropertyAccessExpression(expr)
      ? expr.name
      : ts.isIdentifier(expr)
        ? expr
        : undefined;
    const declarations = name ? checker.getSymbolAtLocation(name)?.declarations : undefined;
    return declarations?.map((decl) => holders.get(decl)).find(Boolean);
  };
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
      const key = serviceOf(node.expression.expression);
      const service = key ? SERVICES[key] : undefined;
      const method = node.expression.name.text;
      if (service && Object.hasOwn(service.methods, method))
        note(anchorOf(node), service.methods[method] ?? todoText(service.id));
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  let count = 0;
  for (const { pos, texts } of notes.values()) count += todoEdit(sf.text, pos, texts, edits);
  return count;
}
