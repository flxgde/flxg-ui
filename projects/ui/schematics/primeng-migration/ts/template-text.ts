import * as ts from 'typescript';

/** Inline `template:` strings of the file plus the files named by `templateUrl` (read via `read`). */
export function componentTemplates(
  sf: ts.SourceFile,
  read: (relativePath: string) => string | undefined,
): string {
  const texts: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      ts.isStringLiteralLike(node.initializer)
    ) {
      if (node.name.text === 'template') texts.push(node.initializer.text);
      if (node.name.text === 'templateUrl') texts.push(read(node.initializer.text) ?? '');
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return texts.join('\n');
}
