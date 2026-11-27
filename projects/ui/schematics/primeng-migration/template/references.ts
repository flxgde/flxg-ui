import type * as Compiler from '@angular/compiler';
import type { AngularCompiler } from './load-compiler';

const source = (ast: unknown): string => (ast as { source?: string | null } | null)?.source ?? '';

/**
 * The source text of every expression in the template (bindings, events, interpolations, blocks, `@let`).
 * The children of a template that declares a `let-<shadowed>` variable are left out (the variable shadows a
 * reference of that name there); the template's own bindings are still collected.
 */
export function expressionText(
  compiler: AngularCompiler,
  nodes: Compiler.TmplAstNode[],
  shadowed?: string,
): string {
  const parts: string[] = [];
  const add = (...asts: unknown[]): void => void parts.push(...asts.map(source));
  class Collector extends compiler.TmplAstRecursiveVisitor {
    override visitBoundAttribute(a: Compiler.TmplAstBoundAttribute): void {
      add(a.value);
    }
    override visitBoundEvent(e: Compiler.TmplAstBoundEvent): void {
      add(e.handler);
    }
    override visitBoundText(t: Compiler.TmplAstBoundText): void {
      add(t.value);
    }
    override visitTemplate(t: Compiler.TmplAstTemplate): void {
      t.templateAttrs.forEach((a) => 'value' in a && typeof a.value !== 'string' && add(a.value));
      if (shadowed && t.variables.some((v) => v.name === shadowed)) {
        // Its own bindings (`[ngTemplateOutlet]`, the right side of `*ngFor`) are evaluated in the parent scope.
        t.inputs.forEach((input) => add(input.value));
        t.outputs.forEach((output) => add(output.handler));
        return;
      }
      super.visitTemplate(t);
    }
    override visitIfBlockBranch(b: Compiler.TmplAstIfBlockBranch): void {
      add(b.expression);
      super.visitIfBlockBranch(b);
    }
    override visitSwitchBlock(b: Compiler.TmplAstSwitchBlock): void {
      add(b.expression);
      b.groups.forEach((g) => g.cases.forEach((c) => add(c.expression)));
      super.visitSwitchBlock(b);
    }
    override visitForLoopBlock(b: Compiler.TmplAstForLoopBlock): void {
      add(b.expression, b.trackBy);
      super.visitForLoopBlock(b);
    }
    override visitLetDeclaration(d: Compiler.TmplAstLetDeclaration): void {
      add(d.value);
    }
    override visitDeferredTrigger(t: Compiler.TmplAstDeferredTrigger): void {
      const trigger = t as { value?: unknown; reference?: string | null };
      add(trigger.value, trigger.reference);
    }
  }
  compiler.tmplAstVisitAll(new Collector(), nodes);
  return parts.join('\n');
}

/** True when `name` appears as an identifier in the expression text. */
export const mentions = (text: string, name: string): boolean =>
  new RegExp(`(?<![\\w$.])${name.replace(/[$]/g, '\\$&')}(?![\\w$])`).test(text);
