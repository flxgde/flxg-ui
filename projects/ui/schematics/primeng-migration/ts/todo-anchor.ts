import * as ts from 'typescript';

/**
 * Where the TODO for `node` goes: the start of the enclosing decorator, otherwise the node itself. A TODO
 * anchored above a decorator stays directly above it when prettier splits the decorator's one-line object over
 * several lines, so the re-run still finds it (`hasTodoAbove`).
 */
export function todoAnchor(node: ts.Node): number {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (ts.isDecorator(parent)) return parent.getStart();
  }
  return node.getStart();
}
