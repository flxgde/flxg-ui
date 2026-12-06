import * as ts from 'typescript';
import { eolOf, todoBlock, todoEdit, type Edit } from './edit';
import { reuseTypeOnly } from './type-only-imports';
import { lookupTarget, targetEntry, type Target } from './lookup';

export interface PrimengSpec {
  decl: ts.ImportDeclaration;
  spec: ts.ImportSpecifier;
  local: string;
  imported: string;
  typeOnly: boolean;
  from: string;
  target?: Target;
}

/** Named imports from `primeng/*` (except `primeng/config`, Step 6) in file order. */
export function collectSpecs(sf: ts.SourceFile): PrimengSpec[] {
  const specs: PrimengSpec[] = [];
  for (const decl of sf.statements.filter(ts.isImportDeclaration)) {
    const from = ts.isStringLiteral(decl.moduleSpecifier) ? decl.moduleSpecifier.text : '';
    const bindings = decl.importClause?.namedBindings;
    if (!from.startsWith('primeng/') || from === 'primeng/config') continue;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const spec of bindings.elements) {
      const imported = (spec.propertyName ?? spec.name).text;
      specs.push({
        decl,
        spec,
        local: spec.name.text,
        imported,
        from,
        typeOnly: spec.isTypeOnly || !!decl.importClause?.isTypeOnly,
        target: lookupTarget(from, imported),
      });
    }
  }
  return specs;
}

/** New names per `@flxgde/ui` entry point; the first primeng declaration that needs one anchors the import. */
export type Additions = Map<string, { anchor: ts.ImportDeclaration; names: Map<string, boolean> }>;

export function addName(additions: Additions, spec: PrimengSpec, name: string): void {
  const entry = targetEntry(spec.target!)!;
  const slot = additions.get(entry) ?? { anchor: spec.decl, names: new Map<string, boolean>() };
  slot.names.set(name, (slot.names.get(name) ?? true) && spec.typeOnly);
  additions.set(entry, slot);
}

function importText(
  names: Map<string, boolean>,
  entry: string,
  quote: string,
  semi: string,
): string {
  const allTypes = [...names.values()].every(Boolean);
  const list = [...names].map(([name, typeOnly]) =>
    typeOnly && !allTypes ? `type ${name}` : name,
  );
  return `import ${allTypes ? 'type ' : ''}{ ${list.join(', ')} } from ${quote}${entry}${quote}${semi}`;
}

/** Adds the names to an existing `@flxgde/ui/<entry>` import, returns the names that still need a new import. */
function mergeExisting(
  sf: ts.SourceFile,
  entry: string,
  names: Map<string, boolean>,
  edits: Edit[],
): Map<string, boolean> {
  names = reuseTypeOnly(sf, entry, names, edits);
  if (names.size === 0) return names;
  const existing = sf.statements.filter(ts.isImportDeclaration).find((decl) => {
    const bindings = decl.importClause?.namedBindings;
    return (
      ts.isStringLiteral(decl.moduleSpecifier) &&
      decl.moduleSpecifier.text === entry &&
      !decl.importClause?.isTypeOnly &&
      bindings &&
      ts.isNamedImports(bindings) &&
      bindings.elements.length > 0
    );
  });
  if (!existing) return names;
  const elements = (existing.importClause!.namedBindings as ts.NamedImports).elements;
  const have = new Set(elements.map((el) => el.name.text));
  const missing = [...names].filter(([name]) => !have.has(name));
  if (missing.length) {
    const text = missing.map(([n, t]) => (t ? `type ${n}` : n)).join(', ');
    edits.push({ pos: elements[elements.length - 1].getEnd(), length: 0, text: `, ${text}` });
  }
  return new Map<string, boolean>();
}

/** Rewrites every primeng declaration: removes migrated names, adds the new imports, places declaration TODOs. */
export function declarationEdits(
  sf: ts.SourceFile,
  specs: PrimengSpec[],
  migrated: Set<PrimengSpec>,
  additions: Additions,
  todosByDecl: Map<ts.ImportDeclaration, string[]>,
): { edits: Edit[]; todos: number } {
  const edits: Edit[] = [];
  const source = sf.text;
  let todos = 0;
  for (const [entry, slot] of additions) slot.names = mergeExisting(sf, entry, slot.names, edits);
  for (const decl of new Set(specs.map((s) => s.decl))) {
    const own = specs.filter((s) => s.decl === decl);
    const kept = own.filter((s) => !migrated.has(s));
    const start = decl.getStart();
    const texts = todosByDecl.get(decl) ?? [];
    if (kept.length === own.length) {
      todos += todoEdit(source, start, texts, edits);
      continue;
    }
    const quote = decl.moduleSpecifier.getText()[0];
    const semi = source[decl.getEnd() - 1] === ';' ? ';' : '';
    const eol = eolOf(source);
    const lines: string[] = [];
    const clause = [
      decl.importClause?.name?.text,
      kept.length ? `{ ${kept.map((s) => s.spec.getText()).join(', ')} }` : undefined,
    ].filter(Boolean);
    if (clause.length) {
      const type = decl.importClause?.isTypeOnly ? 'type ' : '';
      lines.push(
        `import ${type}${clause.join(', ')} from ${decl.moduleSpecifier.getText()}${semi}`,
      );
    }
    for (const [entry, slot] of additions) {
      if (slot.anchor === decl && slot.names.size)
        lines.push(importText(slot.names, entry, quote, semi));
    }
    const length = decl.getEnd() - start;
    if (lines.length === 0) {
      const end = decl.getEnd();
      const eolLength = source.startsWith(eol, end) ? eol.length : 0;
      edits.push({ pos: start, length: length + eolLength, text: '' });
      continue;
    }
    const { block, count } = todoBlock(source, start, texts);
    todos += count;
    edits.push({ pos: start, length, text: block + lines.join(eol) });
  }
  return { edits, todos };
}
