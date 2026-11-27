import * as ts from 'typescript';
import type { TemplateSite } from '../template/todo-comment';

export interface InlineTemplate {
  /** Template source as written (between the quotes). */
  text: string;
  /** Offset of `text` in the TS file. */
  offset: number;
  site: TemplateSite;
  /** The `template:` property, for TODOs about templates that cannot be migrated. */
  property: ts.PropertyAssignment;
  /** False when escape sequences make the source text differ from the string value. */
  migratable: boolean;
}

function isComponentArgument(node: ts.ObjectLiteralExpression): boolean {
  const call = node.parent;
  return (
    ts.isCallExpression(call) &&
    ts.isIdentifier(call.expression) &&
    call.expression.text === 'Component'
  );
}

/** The inline `template: '…'` / `` template: `…` `` strings of `@Component({ … })` (no `${}` substitutions). */
export function inlineTemplates(sf: ts.SourceFile): InlineTemplate[] {
  const found: InlineTemplate[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'template' &&
      ts.isStringLiteralLike(node.initializer) &&
      ts.isObjectLiteralExpression(node.parent) &&
      isComponentArgument(node.parent)
    ) {
      const literal = node.initializer;
      const raw = sf.text.slice(literal.getStart() + 1, literal.getEnd() - 1);
      const quote = sf.text[literal.getStart()] as '`' | "'" | '"';
      found.push({
        text: raw,
        offset: literal.getStart() + 1,
        site: { quote },
        property: node,
        // Cooked text of a template literal has CRLF normalized to LF.
        migratable: raw.replace(/\r\n/g, '\n') === literal.text,
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}
