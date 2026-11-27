import type { Rule, Tree } from '@angular-devkit/schematics';
import { dirname, join, normalize } from '@angular-devkit/core';
import type { PrimengMigrationOptions } from './schema';
import { applyEdits } from './ts/edit';
import { migrateTs } from './ts/migrate-ts';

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
  return (tree, context) => {
    const files = collectFiles(tree, options.path);
    let changed = 0;
    let rewrites = 0;
    let todos = 0;
    for (const file of files.filter((f) => f.endsWith('.ts'))) {
      const result = migrateTs(tree.readText(file), {
        insertTodos: options.insertTodos,
        readTemplate: (url) => tree.read(join(dirname(normalize(file)), url))?.toString('utf8'),
      });
      if (result.edits.length === 0) continue;
      const recorder = tree.beginUpdate(file);
      applyEdits(recorder, result.edits);
      tree.commitUpdate(recorder);
      changed++;
      rewrites += result.rewrites;
      todos += result.todos;
    }
    context.logger.info(
      `Scanned ${files.length} files, ${changed} files changed, ${rewrites} rewrites, ${todos} TODOs added.`,
    );
    return tree;
  };
}
