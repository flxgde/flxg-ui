import type { Rule, Tree } from '@angular-devkit/schematics';
import type { PrimengMigrationOptions } from './schema';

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

/** Entry point of `ng generate @flxg/ui:primeng-migration`. Currently a no-op that only reports. */
export function primengMigration(options: PrimengMigrationOptions): Rule {
  return (tree, context) => {
    const files = collectFiles(tree, options.path);
    context.logger.info(`Scanned ${files.length} files, 0 files changed.`);
    return tree;
  };
}
