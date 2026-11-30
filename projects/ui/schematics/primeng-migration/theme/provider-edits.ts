import * as ts from 'typescript';
import { arrayEdits } from '../ts/array-edits';
import { bump, type Rewrites } from '../report/rewrites';
import { eolOf, indentAt, todoEdit, type Edit } from '../ts/edit';
import { todoAnchor } from '../ts/todo-anchor';
import { removePresetImports } from './preset-imports';
import {
  findCalls,
  fxImport,
  importsOf,
  localName,
  optionKeys,
  plainReferences,
} from './provider-lookup';

export interface ProviderResult {
  edits: Edit[];
  rewrites: Rewrites;
  todos: number;
}

const BY_HAND = 'Add `provideFxUi()` (from `@flxgde/ui`) to the providers by hand.';

/**
 * Adds `provideFxUi()` next to `providePrimeNG(...)`. `keep` (PrimeNG imports remain anywhere in the
 * workspace) keeps the PrimeNG provider with a TODO. Otherwise the calls inside a providers array are
 * replaced (a second call or an existing `provideFxUi()` makes them simply disappear), the theme preset
 * imports that became unused go away and the `primeng/config` import is dropped, unless calls outside
 * an array or plain references remain: those get a TODO and keep the import.
 */
export function providerEdits(source: string, keep: boolean, insertTodos: boolean): ProviderResult {
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const result: ProviderResult = { edits: [], rewrites: {}, todos: 0 };
  const configs = importsOf(sf, (t) => t === 'primeng/config');
  const local = localName(configs);
  if (!local) return result;
  const { name } = local;
  const calls = findCalls(sf, name);
  if (calls.length === 0) return result;
  const fxCalls = findCalls(sf, 'provideFxUi');
  const { edits } = result;
  const todo = (pos: number, text: string): void => {
    if (insertTodos) result.todos += todoEdit(source, pos, [text], edits);
  };
  const eol = eolOf(source);
  const inArray = (call: ts.CallExpression): boolean => ts.isArrayLiteralExpression(call.parent);

  if (keep) {
    const call = calls[0];
    todo(
      todoAnchor(call),
      `Remove \`providePrimeNG\` and the \`primeng/config\` import once no \`primeng/*\` import is left.`,
    );
    if (fxCalls.length) return result;
    if (!inArray(call)) {
      todo(todoAnchor(call), BY_HAND);
      return result;
    }
    const lineStart = source.lastIndexOf('\n', call.getStart() - 1) + 1;
    const ownLine = source.slice(lineStart, call.getStart()).trim() === '';
    const sep = ownLine ? `,${eol}${indentAt(source, todoAnchor(call))}` : ', ';
    edits.push({ pos: call.getEnd(), length: 0, text: `${sep}provideFxUi()` });
    fxImport(sf, edits, (text) =>
      edits.push({ pos: configs[0].getEnd(), length: 0, text: eol + text }),
    );
    bump(result.rewrites, 'providers');
    return result;
  }

  const handled = calls.filter(inArray);
  const byHand = [...calls.filter((c) => !inArray(c)), ...plainReferences(sf, name)];
  for (const node of byHand) todo(todoAnchor(node), BY_HAND);
  const anchor: ts.Node | undefined = fxCalls[0] ?? handled[0];
  if (handled.length === 0 || !anchor) return result;

  const importNeeded = fxCalls.length === 0;
  const arrays = new Map<ts.Node, Map<ts.Node, string | null>>();
  handled.forEach((call, i) => {
    const decisions = arrays.get(call.parent) ?? new Map<ts.Node, string | null>();
    arrays.set(call.parent, decisions);
    decisions.set(call, importNeeded && i === 0 ? 'provideFxUi()' : null);
    const keys = optionKeys(call);
    if (keys.length)
      todo(
        todoAnchor(anchor),
        `\`providePrimeNG({ ${keys.join(', ')} })\` became \`provideFxUi()\`; its options were dropped. Configure @flxgde/ui via provideFxUi({ … }) and the theme CSS (docs/MIGRATION.md, theming).`,
      );
  });
  for (const [array, decisions] of arrays)
    edits.push(...arrayEdits(array as ts.ArrayLiteralExpression, decisions));
  bump(result.rewrites, 'providers', handled.length);

  const gone = removePresetImports(sf, handled, edits);
  for (const from of gone)
    todo(
      todoAnchor(anchor),
      `The PrimeNG theme preset \`${from}\` is no longer used and its import was removed. Pick a @flxgde/ui preset in the global stylesheet (\`@import '@flxgde/ui/themes/relief.css'\`, soft or sharp; docs/MIGRATION.md, theming).`,
    );

  const replacement: string[] = [];
  const addImport = (text: string): void => {
    if (byHand.length) edits.push({ pos: local.decl.getEnd(), length: 0, text: eol + text });
    else replacement.push(text);
  };
  if (importNeeded) fxImport(sf, edits, addImport);
  if (byHand.length === 0) {
    const decl = local.decl;
    const end = decl.getEnd();
    const trail = source.startsWith(eol, end) ? eol.length : 0;
    edits.push({
      pos: decl.getStart(),
      length: end - decl.getStart() + (replacement.length ? 0 : trail),
      text: replacement.join(eol),
    });
  }
  return result;
}
