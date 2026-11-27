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
  /** False when escape sequences or `${}` substitutions make the source differ from the value. */
  migratable: boolean;
  /** Why the template cannot be migrated (when `migratable` is false). */
  reason?: 'escapes' | 'substitutions';
}

function isComponentArgument(node: ts.ObjectLiteralExpression): boolean {
  const call = node.parent;
  return (
    ts.isCallExpression(call) &&
    ts.isIdentifier(call.expression) &&
    call.expression.text === 'Component'
  );
}

/** The inline `template: '…'` / `` template: `…` `` strings of `@Component({ … })` (`${}` ones are reported, not migrated). */
export function inlineTemplates(sf: ts.SourceFile): InlineTemplate[] {
  const found: InlineTemplate[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'template' &&
      (ts.isStringLiteralLike(node.initializer) || ts.isTemplateExpression(node.initializer)) &&
      ts.isObjectLiteralExpression(node.parent) &&
      isComponentArgument(node.parent)
    ) {
      const literal = node.initializer;
      const raw = sf.text.slice(literal.getStart() + 1, literal.getEnd() - 1);
      const quote = sf.text[literal.getStart()] as '`' | "'" | '"';
      const plain = ts.isStringLiteralLike(literal);
      // Cooked text of a template literal has CRLF normalized to LF.
      const migratable = plain && raw.replace(/\r\n/g, '\n') === literal.text;
      found.push({
        text: raw,
        offset: literal.getStart() + 1,
        site: { quote },
        property: node,
        migratable,
        reason: migratable ? undefined : plain ? 'escapes' : 'substitutions',
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}
