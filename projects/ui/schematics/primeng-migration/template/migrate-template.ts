import type * as Compiler from '@angular/compiler';
import { eolOf, type Edit } from '../ts/edit';
import { elementEdits, type TemplateContext } from './element-edits';
import type { AngularCompiler } from './load-compiler';
import type { TemplateSite } from './todo-comment';

export interface TemplateMigrationResult {
  /** Positions relative to the template text. */
  edits: Edit[];
  rewrites: number;
  todos: number;
}

/**
 * Computes the edits for one template (elements, attributes, inputs, outputs, static values).
 * Templates with syntax errors are left alone.
 */
export function migrateTemplate(
  compiler: AngularCompiler,
  text: string,
  site: TemplateSite,
  insertTodos: boolean,
): TemplateMigrationResult {
  const ctx: TemplateContext = {
    text,
    site,
    eol: eolOf(text),
    insertTodos,
    edits: [],
    rewrites: 0,
    todos: 0,
  };
  const parsed = compiler.parseTemplate(text, 'template.html', { preserveWhitespaces: true });
  if (parsed.errors?.length) return { edits: [], rewrites: 0, todos: 0 };

  class Visitor extends compiler.TmplAstRecursiveVisitor {
    override visitElement(element: Compiler.TmplAstElement): void {
      elementEdits(element, ctx);
      super.visitElement(element);
    }
  }
  compiler.tmplAstVisitAll(new Visitor(), parsed.nodes);
  return { edits: ctx.edits, rewrites: ctx.rewrites, todos: ctx.todos };
}
