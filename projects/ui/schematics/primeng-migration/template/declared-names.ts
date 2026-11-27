import type * as Compiler from '@angular/compiler';
import type { AngularCompiler } from './load-compiler';

/**
 * Every variable name declared anywhere inside `nodes`, at any depth: `let-x` / `*ngFor="let x …"` of nested
 * templates, `@for` item and context variables, `@if (…; as x)` and `@let x`.
 */
export function declaredNames(
  compiler: AngularCompiler,
  nodes: Compiler.TmplAstNode[],
): Set<string> {
  const names = new Set<string>();
  class Collect extends compiler.TmplAstRecursiveVisitor {
    override visitTemplate(t: Compiler.TmplAstTemplate): void {
      t.variables.forEach((v) => names.add(v.name));
      super.visitTemplate(t);
    }
    override visitForLoopBlock(b: Compiler.TmplAstForLoopBlock): void {
      names.add(b.item.name);
      b.contextVariables.forEach((v) => names.add(v.name));
      super.visitForLoopBlock(b);
    }
    override visitIfBlockBranch(b: Compiler.TmplAstIfBlockBranch): void {
      if (b.expressionAlias) names.add(b.expressionAlias.name);
      super.visitIfBlockBranch(b);
    }
    override visitLetDeclaration(d: Compiler.TmplAstLetDeclaration): void {
      names.add(d.name);
    }
  }
  compiler.tmplAstVisitAll(new Collect(), nodes);
  return names;
}
