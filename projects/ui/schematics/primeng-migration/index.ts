import type { Rule, Tree } from '@angular-devkit/schematics';
import { dirname, join, normalize } from '@angular-devkit/core';
import { SchematicsException } from '@angular-devkit/schematics';
import type { PrimengMigrationOptions } from './schema';
import { migrateTemplate } from './template/migrate-template';
import { loadCompiler } from './template/load-compiler';
import { applyEdits } from './ts/edit';
import { migrateTheme } from './theme/migrate-theme';
import { migrateInlineTemplates } from './ts/migrate-inline';
import { componentQueries } from './ts/queried-refs';
import { templateUrlTodos } from './ts/template-urls';
import { migrateTs, type TsMigrationResult } from './ts/migrate-ts';

const BUILD_DIRS = ['dist', '.angular'];

/**
 * Collects the `*.ts` / `*.html` files below `path` (or the single file `path` names). Skips
 * `node_modules` anywhere, `dist` / `.angular` only at the workspace root or directly under `path`.
 */
export function collectFiles(tree: Tree, path: string): string[] {
  if (path && tree.exists(path)) {
    if (!/\.(ts|html)$/.test(path)) {
      throw new SchematicsException(`"${path}" is neither a directory nor a .ts / .html file.`);
    }
    return [normalize('/' + path)];
  }
  const dir = tree.getDir(path || '/');
  const base = dir.path.split('/').filter(Boolean).length;
  const files: string[] = [];
  dir.visit((file) => {
    const folders = file.split('/').filter(Boolean).slice(0, -1);
    if (folders.includes('node_modules')) return;
    if (BUILD_DIRS.includes(folders[0]) || BUILD_DIRS.includes(folders[base])) return;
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
    let usedPrimeng = false;
    const queriedRefs = new Map<string, Set<string>>();
    // `.ts` first: the breadcrumb TODO looks at the still unmigrated external template.
    for (const file of files.filter((f) => f.endsWith('.ts'))) {
      const source = tree.readText(file);
      usedPrimeng ||= source.includes('primeng');
      const ts = migrateTs(source, {
        insertTodos: options.insertTodos,
        readTemplate: (url) => tree.read(join(dirname(normalize(file)), url))?.toString('utf8'),
      });
      const queries = componentQueries(source);
      for (const url of queries.templateUrls) {
        const key = join(dirname(normalize(file)), url);
        queriedRefs.set(key, new Set([...(queriedRefs.get(key) ?? []), ...queries.refs]));
      }
      const inline = migrateInlineTemplates(source, compiler, options.insertTodos);
      const urls = templateUrlTodos(
        source,
        (url) => files.includes(join(dirname(normalize(file)), url)),
        options.insertTodos,
      );
      for (const url of urls.skipped) {
        context.logger.warn(
          `${file}: templateUrl "${url}" is outside the migrated path or not .html.`,
        );
      }
      apply(file, {
        edits: [...ts.edits, ...inline.edits, ...urls.edits],
        rewrites: ts.rewrites + inline.rewrites,
        todos: ts.todos + inline.todos + urls.todos,
      });
    }
    const theme = await migrateTheme(
      tree,
      files.filter((f) => f.endsWith('.ts')),
      options.path,
      options.insertTodos,
      usedPrimeng,
    );
    changed += theme.changed;
    rewrites += theme.rewrites;
    todos += theme.todos;
    theme.warnings.forEach((warning) => context.logger.warn(warning));
    for (const file of files.filter((f) => f.endsWith('.html'))) {
      const result = migrateTemplate(
        compiler,
        tree.readText(file),
        { quote: 'file' },
        options.insertTodos,
        queriedRefs.get(file),
      );
      if (result.parseError) context.logger.warn(`${file}: syntax error: ${result.parseError}`);
      apply(file, result);
    }
    context.logger.info(
      `Scanned ${files.length} files, ${changed} files changed, ${rewrites} rewrites, ${todos} TODOs added.`,
    );
  };
}
