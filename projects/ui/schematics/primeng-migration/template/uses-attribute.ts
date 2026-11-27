import type * as Compiler from '@angular/compiler';
import type { AngularCompiler } from './load-compiler';

/** True when an element inside `nodes` (any depth) carries one of `names` as attribute or as `[name]` binding. */
export function usesAttribute(
  compiler: AngularCompiler,
  nodes: Compiler.TmplAstNode[],
  names: readonly string[],
): boolean {
  let found = false;
  class Find extends compiler.TmplAstRecursiveVisitor {
    override visitElement(el: Compiler.TmplAstElement): void {
      const own = [...el.attributes, ...el.inputs].map((a) => a.name);
      if (own.some((name) => names.includes(name))) found = true;
      super.visitElement(el);
    }
  }
  compiler.tmplAstVisitAll(new Find(), nodes);
  return found;
}
