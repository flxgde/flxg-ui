import * as ts from 'typescript';
import { todoEdit, type Edit } from './edit';
import { todoAnchor } from './todo-anchor';
import type { PrimengSpec } from './imports';
import { createChecker, type Ref } from './references';
import { calleeName, holderOf, providerEntry, unwrap } from './service-nodes';
import { SERVICES, anchorOf, todoText } from './service-table';

/**
 * TODOs for the PrimeNG services that stay in the code (`MessageService` & co.): above each
 * injection (constructor parameter, `inject()`, `@Inject`), each call of a mapped method, each
 * unsupported member of `DynamicDialogRef` and each `providers` entry. Receivers are resolved with
 * the single-file type checker; the code is unchanged.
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
    const pos = todoAnchor(at);
    const line = sf.text.lastIndexOf('\n', pos - 1) + 1;
    const entry = notes.get(line) ?? { pos, texts: [] };
    entry.texts.push(text);
    notes.set(line, entry);
  };
  /** Declarations (parameter, property, variable) that hold a service, and the service key. */
  const holders = new Map<ts.Node, string>();
  const isDeclaration = (node: ts.Node): node is ts.ParameterDeclaration =>
    ts.isParameter(node) || ts.isPropertyDeclaration(node) || ts.isVariableDeclaration(node);

  for (const [local, key] of keys) {
    const service = SERVICES[key];
    const injected = (at: ts.Node): void => {
      if (service.injectionTodo !== false) note(at, todoText(service.id));
    };
    for (const { node } of refs.get(local) ?? []) {
      const parent = node.parent;
      if (ts.isTypeReferenceNode(parent)) {
        const decl = holderOf(parent);
        if (isDeclaration(decl)) {
          holders.set(decl, key);
          if (ts.isParameter(decl) && ts.isConstructorDeclaration(decl.parent)) injected(decl);
        }
      } else if (ts.isCallExpression(parent) && parent.arguments[0] === node) {
        const name = calleeName(parent);
        if (name === 'inject') {
          const decl = holderOf(parent);
          if (isDeclaration(decl)) holders.set(decl, key);
          injected(anchorOf(parent));
        } else if (name === 'Inject' && ts.isDecorator(parent.parent)) {
          const decl = parent.parent.parent;
          holders.set(decl, key);
          if (!ts.isParameter(decl) || ts.isConstructorDeclaration(decl.parent)) injected(decl);
        }
      } else if (service.provided) {
        const provider = providerEntry(node);
        if (provider)
          note(
            provider.at,
            `\`${local}\` is not needed in \`${provider.property}\`: \`${service.provided}\` is \`providedIn: 'root'\`, remove the entry.`,
          );
      }
    }
  }

  const checker = createChecker(sf);
  /** Service key of a receiver; `seen` guards against alias cycles (`let a = b; let b = a`). */
  const serviceOf = (receiver: ts.Expression, seen = new Set<ts.Node>()): string | undefined => {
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
    for (const decl of (name && checker.getSymbolAtLocation(name)?.declarations) || []) {
      const key = holders.get(decl);
      if (key) return key;
      // Local alias: `const t = this.messageService; t.add()`
      const init = isDeclaration(decl) ? decl.initializer : undefined;
      if (init && !seen.has(decl)) {
        const aliased = serviceOf(init, seen.add(decl));
        if (aliased) return aliased;
      }
    }
    return undefined;
  };
  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAccessExpression(node)) {
      const key = serviceOf(node.expression);
      const service = key ? SERVICES[key] : undefined;
      const member = node.name.text;
      const isCall = ts.isCallExpression(node.parent) && node.parent.expression === node;
      if (service && isCall && Object.hasOwn(service.methods, member))
        note(anchorOf(node), service.methods[member]);
      else if (service?.members && !service.members.supported.includes(member))
        note(anchorOf(node), service.members.texts[member] ?? service.members.fallback);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  let count = 0;
  for (const { pos, texts } of notes.values()) count += todoEdit(sf.text, pos, texts, edits);
  return count;
}
