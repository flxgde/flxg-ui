import * as ts from 'typescript';
import { eolOf, indentAt, todoEdit, type Edit } from '../ts/edit';

const PRESET = /^@(primeuix|primeng)\/themes(\/|$)/;
const FX = '@flxg/ui';

export interface ProviderResult {
  edits: Edit[];
  rewrites: number;
  todos: number;
}

function importsOf(sf: ts.SourceFile, from: (text: string) => boolean): ts.ImportDeclaration[] {
  return sf.statements
    .filter(ts.isImportDeclaration)
    .filter((d) => ts.isStringLiteral(d.moduleSpecifier) && from(d.moduleSpecifier.text));
}

function findCalls(sf: ts.SourceFile, name: string): ts.CallExpression[] {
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

/** Local name of `providePrimeNG` imported from `primeng/config`. */
function localName(configs: ts.ImportDeclaration[]): string | undefined {
  for (const decl of configs) {
    const bindings = decl.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    const spec = bindings.elements.find(
      (el) => (el.propertyName ?? el.name).text === 'providePrimeNG',
    );
    if (spec) return spec.name.text;
  }
  return undefined;
}

function optionKeys(call: ts.CallExpression): string[] {
  const arg = call.arguments[0];
  if (!arg || !ts.isObjectLiteralExpression(arg)) return arg ? ['…'] : [];
  return arg.properties.map((p) => (p.name ? p.name.getText() : '…'));
}

/** `provideFxUi` import: merged into an existing `@flxg/ui` import, otherwise `fallback` places a new one. */
function fxImport(sf: ts.SourceFile, edits: Edit[], fallback: (text: string) => void): void {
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

/**
 * Adds `provideFxUi()` next to `providePrimeNG(...)`. `keep` (PrimeNG imports remain elsewhere) keeps the
 * PrimeNG provider with a TODO, otherwise it is replaced and the `primeng/config` import dropped.
 */
export function providerEdits(source: string, keep: boolean, insertTodos: boolean): ProviderResult {
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const result: ProviderResult = { edits: [], rewrites: 0, todos: 0 };
  const configs = importsOf(sf, (t) => t === 'primeng/config');
  const name = localName(configs);
  if (!name) return result;
  const calls = findCalls(sf, name);
  if (calls.length === 0) return result;
  const hasFx = findCalls(sf, 'provideFxUi').length > 0;
  const { edits } = result;
  const todo = (pos: number, text: string): void => {
    if (insertTodos) result.todos += todoEdit(source, pos, [text], edits);
  };
  const eol = eolOf(source);

  if (keep || hasFx) {
    const call = calls[0];
    todo(
      call.getStart(),
      `Remove \`providePrimeNG\` and the \`primeng/config\` import once no \`primeng/*\` import is left.`,
    );
    if (hasFx) return result;
    const inArray = ts.isArrayLiteralExpression(call.parent);
    if (!inArray) {
      todo(call.getStart(), 'Add `provideFxUi()` (from `@flxg/ui`) to the providers by hand.');
      return result;
    }
    const lineStart = source.lastIndexOf('\n', call.getStart() - 1) + 1;
    const ownLine = source.slice(lineStart, call.getStart()).trim() === '';
    const sep = ownLine ? `,${eol}${indentAt(source, call.getStart())}` : ', ';
    edits.push({ pos: call.getEnd(), length: 0, text: `${sep}provideFxUi()` });
    fxImport(sf, edits, (text) =>
      edits.push({ pos: configs[0].getEnd(), length: 0, text: eol + text }),
    );
    result.rewrites++;
    return result;
  }

  for (const call of calls) {
    const keys = optionKeys(call);
    if (keys.length)
      todo(
        call.getStart(),
        `\`providePrimeNG({ ${keys.join(', ')} })\` became \`provideFxUi()\`; its options were dropped. Configure @flxg/ui via provideFxUi({ … }) and the theme CSS (docs/MIGRATION.md, theming).`,
      );
    edits.push({ pos: call.getStart(), length: call.getWidth(), text: 'provideFxUi()' });
    result.rewrites++;
  }
  const decl = configs.find(
    (d) => d.importClause?.namedBindings && ts.isNamedImports(d.importClause.namedBindings),
  )!;
  const replacement: string[] = [];
  fxImport(sf, edits, (text) => replacement.push(text));
  const end = decl.getEnd();
  const trail = source.startsWith(eol, end) ? eol.length : 0;
  edits.push({
    pos: decl.getStart(),
    length: end - decl.getStart() + (replacement.length ? 0 : trail),
    text: replacement.join(eol),
  });
  for (const preset of importsOf(sf, (t) => PRESET.test(t)))
    todo(
      preset.getStart(),
      "The PrimeNG theme preset is no longer used. Pick a @flxg/ui preset in the global stylesheet (`@import '@flxg/ui/themes/relief.css'`, soft or sharp; docs/MIGRATION.md, theming) and remove this import.",
    );
  return result;
}
