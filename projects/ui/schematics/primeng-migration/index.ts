import type { Rule, Tree } from '@angular-devkit/schematics';
import { dirname, join, normalize } from '@angular-devkit/core';
import type { PrimengMigrationOptions } from './schema';
import { migrateTemplate } from './template/migrate-template';
import { loadCompiler } from './template/load-compiler';
import { applyEdits } from './ts/edit';
import { migrateInlineTemplates } from './ts/migrate-inline';
import { migrateTs, type TsMigrationResult } from './ts/migrate-ts';

const SKIPPED_DIRS = ['/node_modules/', '/dist/', '/.angular/'];

/** Collects the `*.ts` / `*.html` files below `path`, skipping build output and dependencies. */
export function collectFiles(tree: Tree, path: string): string[] {
  const files: string[] = [];
  tree.getDir(path || '/').visit((file) => {
    if (SKIPPED_DIRS.some((dir) => file.includes(dir))) return;
    if (file.endsWith('.ts') || file.endsWith('.html')) files.push(file);
  });
  return files;
}

/** Entry point of `ng generate @flxg/ui:primeng-migration`. */
export function primengMigration(options: PrimengMigrationOptions): Rule {
  return async (tree, context) => {
    const compiler = await loadCompiler();
    const files = collectFiles(tree, options.path);
    let changed = 0;
    let rewrites = 0;
    let todos = 0;
    const apply = (file: string, result: TsMigrationResult): void => {
      if (result.edits.length === 0) return;
      const recorder = tree.beginUpdate(file);
      applyEdits(recorder, result.edits);
      tree.commitUpdate(recorder);
      changed++;
      rewrites += result.rewrites;
      todos += result.todos;
    };
    // `.ts` first: the breadcrumb TODO looks at the still unmigrated external template.
    for (const file of files.filter((f) => f.endsWith('.ts'))) {
      const source = tree.readText(file);
      const ts = migrateTs(source, {
        insertTodos: options.insertTodos,
        readTemplate: (url) => tree.read(join(dirname(normalize(file)), url))?.toString('utf8'),
      });
      const inline = migrateInlineTemplates(source, compiler, options.insertTodos);
      apply(file, {
        edits: [...ts.edits, ...inline.edits],
        rewrites: ts.rewrites + inline.rewrites,
        todos: ts.todos + inline.todos,
      });
    }
    for (const file of files.filter((f) => f.endsWith('.html'))) {
      const result = migrateTemplate(
        compiler,
        tree.readText(file),
        { quote: 'file' },
        options.insertTodos,
      );
      apply(file, result);
    }
    context.logger.info(
      `Scanned ${files.length} files, ${changed} files changed, ${rewrites} rewrites, ${todos} TODOs added.`,
    );
  };
}
