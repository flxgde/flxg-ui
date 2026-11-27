import type * as Compiler from '@angular/compiler';
import type { AngularCompiler } from './load-compiler';

/** One open scope between the header template and the current element. */
interface Scope {
  /** Names this scope declares (`let-x`, loop item, `@let`). */
  declares: string[];
  /** The loop of this scope: `item` over the plain variable `source`. */
  loop?: { item: string; source: string };
}

/**
 * Finds the column variable for `pReorderableColumn`: the item of the innermost `@for` / `*ngFor` over the
 * `columns` of the enclosing header template (its `$implicit` variable). Shadowing is respected: a nested scope
 * that redeclares the header variable (before the loop) or the item (after it) makes the field unknown.
 */
export class ColumnLoops {
  private header?: { name: string; at: number };
  private readonly scopes: Scope[] = [];

  constructor(private readonly compiler: AngularCompiler) {}

  /** Enters the header template of a table (`let-columns`); `undefined` when it has no `$implicit` variable. */
  enterHeader(variables: Compiler.TmplAstVariable[]): void {
    const implicit = variables.find((v) => !v.value || v.value === '$implicit');
    this.header = implicit ? { name: implicit.name, at: this.scopes.length } : undefined;
    this.scopes.push({ declares: variables.map((v) => v.name) });
  }

  enterTemplate(template: Compiler.TmplAstTemplate): void {
    const forOf = template.templateAttrs.find((a) => a.name === 'ngForOf');
    const item = template.variables.find((v) => !v.value || v.value === '$implicit');
    const source = forOf && 'value' in forOf ? this.plainRead(forOf.value) : undefined;
    this.scopes.push({
      declares: template.variables.map((v) => v.name),
      loop: item && source ? { item: item.name, source } : undefined,
    });
  }

  enterFor(block: Compiler.TmplAstForLoopBlock): void {
    this.scopes.push({
      declares: [block.item.name, ...block.contextVariables.map((v) => v.name)],
      loop: { item: block.item.name, source: this.plainRead(block.expression) ?? '' },
    });
  }

  /** A scope without a loop (`@if (…; as x)` declares `x`). */
  enterOther(declares: string[]): void {
    this.scopes.push({ declares });
  }

  exit(): void {
    this.scopes.pop();
    if (this.header && this.header.at === this.scopes.length) this.header = undefined;
  }

  /** A `@let` hides outer names for the rest of the current scope. */
  declare(name: string): void {
    this.scopes.at(-1)?.declares.push(name);
  }

  /** `<item>.field` of the innermost loop over the header columns, or `undefined`. */
  field(): string | undefined {
    const header = this.header;
    if (!header) return undefined;
    for (let j = this.scopes.length - 1; j > header.at; j--) {
      const loop = this.scopes[j].loop;
      if (!loop || loop.source !== header.name) continue;
      const between = this.scopes.slice(header.at + 1, j);
      const above = this.scopes.slice(j + 1);
      const sourceHidden = between.some((s) => s.declares.includes(header.name));
      const itemHidden = above.some((s) => s.declares.includes(loop.item));
      if (!sourceHidden && !itemHidden) return `${loop.item}.field`;
    }
    return undefined;
  }

  private plainRead(ast: unknown): string | undefined {
    const c = this.compiler;
    const inner = ast instanceof c.ASTWithSource ? ast.ast : ast;
    return inner instanceof c.PropertyRead &&
      inner.receiver instanceof c.ImplicitReceiver &&
      !(inner.receiver instanceof c.ThisReceiver)
      ? inner.name
      : undefined;
  }
}
