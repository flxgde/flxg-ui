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
import { MigrationReport } from './report/migration-report';
import { findTodos, type OpenTodo } from './report/open-todos';
import { REPORT_FILE, renderReport } from './report/render-markdown';
import { mergeRewrites, type Rewrites } from './report/rewrites';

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

/** Writes `flxg-migration-report.md` (not on a run without changes and open TODOs). */
function writeReport(tree: Tree, report: MigrationReport, files: string[]): void {
  const open = new Map<string, OpenTodo[]>();
  for (const file of new Set([...files, ...report.files.keys()])) {
    if (!tree.exists(file)) continue;
    const todos = findTodos(tree.readText(file));
    if (todos.length) open.set(file, todos);
  }
  if (report.files.size === 0 && open.size === 0) return;
  const text = renderReport(report, open);
  const path = '/' + REPORT_FILE;
  if (tree.exists(path)) tree.overwrite(path, text);
  else tree.create(path, text);
}

/** Entry point of `ng generate @flxgde/ui:primeng-migration`. */
export function primengMigration(options: PrimengMigrationOptions): Rule {
  return async (tree, context) => {
    const compiler = await loadCompiler();
    const files = collectFiles(tree, options.path);
    if (
      files.length === 0 &&
      options.path &&
      !tree.exists(options.path) &&
      !tree.getDir(options.path).subfiles.length &&
      !tree.getDir(options.path).subdirs.length
    ) {
      throw new SchematicsException(`"${options.path}" does not exist`);
    }
    const report = new MigrationReport();
    report.scanned = files.length;
    const apply = (file: string, result: TsMigrationResult): void => {
      result.warnings.forEach((warning) => report.warn(`${file}: ${warning}`));
      if (result.edits.length === 0) return;
      const recorder = tree.beginUpdate(file);
      applyEdits(recorder, result.edits);
      tree.commitUpdate(recorder);
      report.add(file, result.rewrites, result.todos);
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
        report.warn(`${file}: templateUrl "${url}" is outside the migrated path or not .html.`);
      }
      const rewrites: Rewrites = {};
      mergeRewrites(rewrites, ts.rewrites);
      mergeRewrites(rewrites, inline.rewrites);
      apply(file, {
        edits: [...ts.edits, ...inline.edits, ...urls.edits],
        rewrites,
        todos: ts.todos + inline.todos + urls.todos,
        warnings: [...ts.warnings, ...inline.warnings],
      });
    }
    await migrateTheme(report, tree, files, options.path, options.insertTodos, usedPrimeng);
    for (const file of files.filter((f) => f.endsWith('.html'))) {
      const result = migrateTemplate(
        compiler,
        tree.readText(file),
        { quote: 'file' },
        options.insertTodos,
        queriedRefs.get(file),
      );
      apply(file, {
        ...result,
        warnings: result.parseError ? [`syntax error: ${result.parseError}`] : [],
      });
    }
    if (options.report) writeReport(tree, report, files);
    report.warnings.forEach((warning) => context.logger.warn(warning));
    context.logger.info(report.summary());
  };
}
