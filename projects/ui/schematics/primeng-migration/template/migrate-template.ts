import type * as Compiler from '@angular/compiler';
import { eolOf, type Edit } from '../ts/edit';
import { tableBodyContext, treeTableBodyContext } from '../mapping';
import { ColumnLoops } from './column-loops';
import { contextEdits } from './context-edits';
import { keyEdits } from './key-edits';
import { elementEdits, type TemplateContext } from './element-edits';
import { elementTemplateTodo, templateEdits } from './template-edits';
import { registerExisting, type Frame } from './frames';
import { expressionText, mentions } from './references';
import type { AngularCompiler } from './load-compiler';
import type { Rewrites } from '../report/rewrites';
import { todoInsert, type TemplateSite } from './todo-comment';

export interface TemplateMigrationResult {
  /** Positions relative to the template text. */
  edits: Edit[];
  rewrites: Rewrites;
  todos: number;
  /** First parser message when the template has syntax errors (nothing was migrated). */
  parseError?: string;
}

const I18N_TODO =
  'Elements inside this i18n message were not renamed (renaming changes the i18n message id); migrate them by hand and update the translations.';
const PARSE_TODO = 'This template has a syntax error and was not migrated: ';

/** The text of the parse-error TODO (also used above inline `template:` properties). */
export const parseErrorTodo = (message: string): string => PARSE_TODO + message;

const hasI18n = (el: Compiler.TmplAstElement): boolean =>
  el.i18n !== undefined || el.attributes.some((attr) => attr.name === 'i18n');

/**
 * Computes the edits for one template (elements, attributes, inputs, outputs, static values).
 * Templates with syntax errors are left alone, a TODO is added at the top of an external file.
 */
export function migrateTemplate(
  compiler: AngularCompiler,
  text: string,
  site: TemplateSite,
  insertTodos: boolean,
  /** Reference names used by `viewChild` / `contentChild` queries of the owning component. */
  queried: ReadonlySet<string> = new Set(),
): TemplateMigrationResult {
  const eol = eolOf(text);
  const context = (todos: boolean): TemplateContext => ({
    text,
    site,
    eol,
    insertTodos: todos,
    edits: [],
    rewrites: {},
    todos: 0,
  });
  const ctx = context(insertTodos);
  const parsed = compiler.parseTemplate(text, 'template.html', { preserveWhitespaces: true });
  if (parsed.errors?.length) {
    const message = parsed.errors[0].msg.split('\n')[0].trim();
    const result: TemplateMigrationResult = {
      edits: [],
      rewrites: {},
      todos: 0,
      parseError: message,
    };
    const comment = `<!-- TODO(flxg-migration): ${parseErrorTodo(message).replace(/--/g, '- -')} -->`;
    if (insertTodos && site.quote === 'file' && /<p-/.test(text) && !text.startsWith(comment)) {
      result.edits.push({ pos: 0, length: 0, text: comment + eol });
      result.todos = 1;
    }
    return result;
  }

  const isReferenced = (name: string): boolean =>
    queried.has(name) || mentions(expressionText(compiler, parsed.nodes, name), name);
  const frame = (name?: string): Frame => ({ name, converted: new Set() });
  const columns = new ColumnLoops(compiler);
  const isTemplateOf = (template: Compiler.TmplAstTemplate, directive: string, applied?: string) =>
    applied === directive || template.attributes.some((a) => a.name === directive);

  class Visitor extends compiler.TmplAstRecursiveVisitor {
    constructor(
      private readonly target: TemplateContext,
      private readonly guardI18n: boolean,
      private readonly frames: Frame[] = [],
    ) {
      super();
    }
    override visitTemplate(template: Compiler.TmplAstTemplate): void {
      const applied = templateEdits(template, this.frames, this.target, isReferenced);
      const parent = this.frames.at(-1);
      if (this.guardI18n && parent?.name) {
        const directive = (name: string): boolean => isTemplateOf(template, name, applied);
        const tree = treeTableBodyContext;
        if (tree.hosts.includes(parent.name) && directive(tree.directive))
          contextEdits(compiler, template, tree, this.target);
        if (tableBodyContext.hosts.includes(parent.name) && directive(tableBodyContext.directive))
          keyEdits(template, tableBodyContext, this.target);
      }
      if (parent?.name === 'p-table' && isTemplateOf(template, 'fxTableHeader', applied))
        columns.enterHeader(template.variables);
      else columns.enterTemplate(template);
      registerExisting(this.frames, template.attributes);
      // A real `<ng-template>` is a new scope; structural wrappers (`*ngIf`) are transparent.
      const scope = template.tagName === 'ng-template';
      if (scope) this.frames.push(frame());
      super.visitTemplate(template);
      if (scope) this.frames.pop();
      columns.exit();
    }
    override visitForLoopBlock(block: Compiler.TmplAstForLoopBlock): void {
      columns.enterFor(block);
      compiler.tmplAstVisitAll(this, block.children);
      columns.exit();
      block.empty?.visit(this);
    }
    override visitIfBlockBranch(branch: Compiler.TmplAstIfBlockBranch): void {
      columns.enterOther(branch.expressionAlias ? [branch.expressionAlias.name] : []);
      super.visitIfBlockBranch(branch);
      columns.exit();
    }
    override visitLetDeclaration(declaration: Compiler.TmplAstLetDeclaration): void {
      columns.declare(declaration.name);
    }
    override visitElement(element: Compiler.TmplAstElement): void {
      elementEdits(element, this.target, columns.field());
      elementTemplateTodo(element, this.frames, this.target);
      registerExisting(this.frames, element.attributes);
      if (!this.guardI18n || !hasI18n(element)) {
        this.frames.push(frame(element.name));
        super.visitElement(element);
        this.frames.pop();
        return;
      }
      // Children of an i18n host stay as they are; only report that something would change.
      const dry = context(false);
      compiler.tmplAstVisitAll(new Visitor(dry, false, [frame(element.name)]), element.children);
      if (dry.edits.length === 0 || !insertTodos) return;
      const insert = todoInsert(text, element.startSourceSpan.start.offset, [I18N_TODO], site, eol);
      if (insert) {
        ctx.edits.push({ pos: insert.pos, length: 0, text: insert.text });
        ctx.todos += insert.count;
      }
    }
  }
  compiler.tmplAstVisitAll(new Visitor(ctx, true), parsed.nodes);
  return { edits: ctx.edits, rewrites: ctx.rewrites, todos: ctx.todos };
}
