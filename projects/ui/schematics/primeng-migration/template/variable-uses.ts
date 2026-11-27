import type * as Compiler from '@angular/compiler';
import type { AngularCompiler } from './load-compiler';

/** One read of a template variable inside an expression (absolute offsets in the template text). */
export interface VariableUse {
  name: string;
  start: number;
  end: number;
  /** `{ name }` written as an object literal shorthand. */
  shorthand: boolean;
  /** The property read directly on the variable (`row.level` -> `level`). */
  member?: string;
}

/**
 * Every read of the variables `names` in the expressions of `nodes`, resolved on the parsed expression ASTs and
 * aware of shadowing: a nested `let-x`, `@for (x of …)`, `@if (…; as x)` and `@let x` hide the outer `x`.
 * Own bindings of a template (`[ngTemplateOutlet]`, the right side of `*ngFor`) belong to the outer scope.
 */
export function variableUses(
  compiler: AngularCompiler,
  nodes: Compiler.TmplAstNode[],
  names: ReadonlySet<string>,
): VariableUse[] {
  const uses: VariableUse[] = [];
  const members = new Map<number, string>();
  const shorthands = new Set<number>();
  let shadowed = new Set<string>();
  /** The read when `ast` is a plain (not `this.`) read of a tracked, unshadowed variable. */
  const tracked = (ast: Compiler.AST): Compiler.PropertyRead | undefined =>
    ast instanceof compiler.PropertyRead &&
    ast.receiver instanceof compiler.ImplicitReceiver &&
    !(ast.receiver instanceof compiler.ThisReceiver) &&
    names.has(ast.name) &&
    !shadowed.has(ast.name)
      ? ast
      : undefined;

  class Reads extends compiler.RecursiveAstVisitor {
    override visitSafePropertyRead(ast: Compiler.SafePropertyRead, context: unknown): void {
      const receiver = tracked(ast.receiver);
      if (receiver) members.set(receiver.nameSpan.start, ast.name);
      super.visitSafePropertyRead(ast, context);
    }
    override visitKeyedRead(ast: Compiler.KeyedRead, context: unknown): void {
      const receiver = tracked(ast.receiver);
      if (receiver && ast.key instanceof compiler.LiteralPrimitive)
        members.set(receiver.nameSpan.start, String(ast.key.value));
      super.visitKeyedRead(ast, context);
    }
    override visitPropertyRead(ast: Compiler.PropertyRead, context: unknown): void {
      const receiver = tracked(ast.receiver);
      if (tracked(ast)) {
        const start = ast.nameSpan.start;
        uses.push({
          name: ast.name,
          start,
          end: ast.nameSpan.end,
          shorthand: shorthands.has(start),
        });
      } else if (receiver) {
        members.set(receiver.nameSpan.start, ast.name);
      }
      super.visitPropertyRead(ast, context);
    }
    override visitLiteralMap(ast: Compiler.LiteralMap, context: unknown): void {
      ast.keys.forEach((key, i) => {
        const value = ast.values[i];
        const shorthand = 'isShorthandInitialized' in key && key.isShorthandInitialized;
        if (shorthand && value instanceof compiler.PropertyRead)
          shorthands.add(value.nameSpan.start);
      });
      super.visitLiteralMap(ast, context);
    }
  }
  const reads = new Reads();
  const read = (ast: unknown): void => {
    (ast as Compiler.AST | null)?.visit(reads);
  };
  const scoped = (declared: string[], run: () => void): void => {
    const saved = shadowed;
    shadowed = new Set([...saved, ...declared.filter((name) => names.has(name))]);
    run();
    shadowed = saved;
  };
  const visitAll = (walker: Walker, children: Compiler.TmplAstNode[]): void => {
    compiler.tmplAstVisitAll(walker, children);
  };

  class Walker extends compiler.TmplAstRecursiveVisitor {
    override visitBoundAttribute(a: Compiler.TmplAstBoundAttribute): void {
      read(a.value);
    }
    override visitBoundEvent(e: Compiler.TmplAstBoundEvent): void {
      read(e.handler);
    }
    override visitBoundText(t: Compiler.TmplAstBoundText): void {
      read(t.value);
    }
    override visitTemplate(t: Compiler.TmplAstTemplate): void {
      t.templateAttrs.forEach((a) => 'value' in a && typeof a.value !== 'string' && read(a.value));
      t.inputs.forEach((input) => read(input.value));
      t.outputs.forEach((output) => read(output.handler));
      scoped(
        t.variables.map((v) => v.name),
        () => visitAll(this, t.children),
      );
    }
    override visitIfBlockBranch(b: Compiler.TmplAstIfBlockBranch): void {
      read(b.expression);
      scoped(b.expressionAlias ? [b.expressionAlias.name] : [], () => visitAll(this, b.children));
    }
    override visitSwitchBlock(b: Compiler.TmplAstSwitchBlock): void {
      read(b.expression);
      b.groups.forEach((group) => {
        group.cases.forEach((c) => read(c.expression));
        scoped([], () => visitAll(this, group.children));
      });
    }
    override visitForLoopBlock(b: Compiler.TmplAstForLoopBlock): void {
      read(b.expression);
      scoped([b.item.name, ...b.contextVariables.map((v) => v.name)], () => {
        read(b.trackBy);
        visitAll(this, b.children);
      });
      if (b.empty) this.visitForLoopBlockEmpty(b.empty);
    }
    override visitForLoopBlockEmpty(b: Compiler.TmplAstForLoopBlockEmpty): void {
      scoped([], () => visitAll(this, b.children));
    }
    override visitDeferredBlockPlaceholder = this.visitForLoopBlockEmpty as never;
    override visitDeferredBlockLoading = this.visitForLoopBlockEmpty as never;
    override visitDeferredBlockError = this.visitForLoopBlockEmpty as never;
    override visitLetDeclaration(d: Compiler.TmplAstLetDeclaration): void {
      read(d.value);
      if (names.has(d.name)) shadowed.add(d.name);
    }
    override visitDeferredTrigger(t: Compiler.TmplAstDeferredTrigger): void {
      read((t as { value?: unknown }).value);
    }
  }
  visitAll(new Walker(), nodes);
  // A two-way binding (`[(ngModel)]="x.y"`) reads the same expression as input and as output: count it once.
  const seen = new Set<number>();
  const unique = uses.filter((use) => !seen.has(use.start) && seen.add(use.start));
  return unique.map((use) => ({ ...use, member: members.get(use.start) }));
}
