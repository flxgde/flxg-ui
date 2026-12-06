import * as ts from 'typescript';
import type { Edit } from './edit';

/**
 * A name already imported with `import type { … } from '<entry>'` is not added again: a value use drops the
 * `type` keyword of that declaration and marks every other name inline (`import { FxTag, type FxTagVariant }`, valid
 * under `verbatimModuleSyntax`), a type-only use keeps it.
 */
export function reuseTypeOnly(
  sf: ts.SourceFile,
  entry: string,
  names: Map<string, boolean>,
  edits: Edit[],
): Map<string, boolean> {
  const rest = new Map(names);
  for (const decl of sf.statements.filter(ts.isImportDeclaration)) {
    const clause = decl.importClause;
    const bindings = clause?.namedBindings;
    if (!clause?.isTypeOnly || !bindings || !ts.isNamedImports(bindings)) continue;
    if (!ts.isStringLiteral(decl.moduleSpecifier) || decl.moduleSpecifier.text !== entry) continue;
    const held = bindings.elements.filter((el) => rest.has(el.name.text));
    if (held.length === 0) continue;
    if (held.some((el) => rest.get(el.name.text) === false)) {
      edits.push({
        pos: clause.getStart(),
        length: bindings.getStart() - clause.getStart(),
        text: '',
      });
      for (const el of bindings.elements) {
        if (rest.get(el.name.text) !== false)
          edits.push({ pos: el.getStart(), length: 0, text: 'type ' });
      }
    }
    for (const el of held) rest.delete(el.name.text);
  }
  return rest;
}
