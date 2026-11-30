import * as ts from 'typescript';
import { todos as todoTable } from '../mapping';
import { arrayEdits } from './array-edits';
import { todoEdit, type Edit } from './edit';
import { todoAnchor } from './todo-anchor';
import {
  addName,
  collectSpecs,
  declarationEdits,
  type Additions,
  type PrimengSpec,
} from './imports';
import { keptSymbolTodo, moduleTodo, targetName } from './lookup';
import { bump, type Rewrites } from '../report/rewrites';
import { collectRefs } from './references';
import { serviceTodos } from './service-calls';
import { componentTemplates } from './template-text';
import { unsupportedEdits } from './unsupported';

export interface TsMigrationResult {
  edits: Edit[];
  /** Identifiers renamed or removed (imports themselves are not counted). */
  rewrites: Rewrites;
  todos: number;
  /** Problems the log should mention (without the file name). */
  warnings: string[];
}

export interface TsMigrationOptions {
  insertTodos: boolean;
  /** Reads a `templateUrl` relative to the component file. */
  readTemplate: (relativePath: string) => string | undefined;
}

const todoText = (id: string): string => todoTable.find((todo) => todo.id === id)?.text ?? id;

/** Computes the edits for one `.ts` file: PrimeNG imports, decorator arrays, type references. */
export function migrateTs(source: string, options: TsMigrationOptions): TsMigrationResult {
  const sf = ts.createSourceFile('file.ts', source, ts.ScriptTarget.ES2022, true);
  const specs = collectSpecs(sf);
  const result: TsMigrationResult = { edits: [], rewrites: {}, todos: 0, warnings: [] };
  if (options.insertTodos) result.todos += unsupportedEdits(sf, result.edits);
  if (specs.length === 0) return result;

  const refs = collectRefs(
    sf,
    specs.map((s) => s.spec),
  );
  const additions: Additions = new Map();
  const migrated = new Set<PrimengSpec>();
  const decisions = new Map<ts.Node, string | null>();
  const arrays = new Set<ts.ArrayLiteralExpression>();
  const declTodos = new Map<ts.ImportDeclaration, string[]>();
  const propTodos = new Map<ts.Node, string[]>();
  const noteDecl = (decl: ts.ImportDeclaration, text: string): void => {
    declTodos.set(decl, [...(declTodos.get(decl) ?? []), text]);
  };
  let usesBreadcrumb: boolean | undefined;

  for (const spec of specs) {
    const own = refs.get(spec.local) ?? [];
    const target = spec.target;
    if (!target) {
      noteDecl(
        spec.decl,
        `\`${spec.imported}\` has no @flxgde/ui mapping, migrate it by hand (docs/MIGRATION.md).`,
      );
      continue;
    }
    if (own.some((ref) => ref.exported)) {
      noteDecl(
        spec.decl,
        `\`${spec.imported}\` is re-exported with \`export { ... }\`, migrate it by hand (docs/MIGRATION.md).`,
      );
      continue;
    }
    const kept = keptSymbolTodo(target);
    if (kept) noteDecl(spec.decl, todoText(kept));
    const names = own.map((ref) => targetName(target, ref.ctx));
    if (
      names.includes(undefined) ||
      (own.length === 0 && targetName(target, 'other') === undefined)
    )
      continue;
    const dropped = targetName(target, 'other') === null;
    if (dropped && !own.every((ref) => ref.array)) continue;
    migrated.add(spec);
    own.forEach((ref, i) => {
      const name = names[i] as string | null;
      bump(result.rewrites, ref.array ? 'decorators' : 'symbols');
      if (name) addName(additions, spec, name);
      if (ref.array) {
        arrays.add(ref.array);
        decisions.set(ref.node, name);
      } else {
        const text = ref.shorthand ? `${ref.node.text}: ${name}` : name!;
        result.edits.push({ pos: ref.node.getStart(), length: ref.node.getWidth(), text });
      }
      const id = moduleTodo(target);
      if (name === null && id) {
        const prop = ref.array!.parent;
        propTodos.set(prop, [...(propTodos.get(prop) ?? []), todoText(id)]);
      }
    });
    if (own.length && 'symbol' in target && target.symbol.todo === 'menuitem-breadcrumb') {
      usesBreadcrumb ??= /<p-breadcrumb[\s/>]/.test(componentTemplates(sf, options.readTemplate));
      if (usesBreadcrumb) noteDecl(spec.decl, todoText(target.symbol.todo));
    }
  }

  bump(result.rewrites, 'imports', migrated.size);
  if (options.insertTodos) result.todos += serviceTodos(sf, specs, refs, result.edits);
  for (const array of arrays) result.edits.push(...arrayEdits(array, decisions));
  if (!options.insertTodos) {
    declTodos.clear();
    propTodos.clear();
  }
  for (const [prop, texts] of propTodos) {
    result.todos += todoEdit(source, todoAnchor(prop), texts, result.edits);
  }
  const decl = declarationEdits(sf, specs, migrated, additions, declTodos);
  result.edits.push(...decl.edits);
  result.todos += decl.todos;
  return result;
}
