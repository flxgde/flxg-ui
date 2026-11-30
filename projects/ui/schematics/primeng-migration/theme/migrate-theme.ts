import type { Tree } from '@angular-devkit/schematics';
import type { MigrationReport } from '../report/migration-report';
import { applyEdits } from '../ts/edit';
import { hasRemainingPrimeng } from './remaining';
import { providerEdits } from './provider-edits';
import { addThemeImport } from './stylesheet';

const BUILD_DIRS = ['dist', '.angular'];

/** Every `.ts` file of the workspace (not below `node_modules`, `dist` or `.angular` at the root). */
function workspaceTsFiles(tree: Tree): string[] {
  const files: string[] = [];
  tree.getDir('/').visit((file) => {
    const folders = file.split('/').filter(Boolean).slice(0, -1);
    if (folders.includes('node_modules') || BUILD_DIRS.includes(folders[0])) return;
    if (file.endsWith('.ts')) files.push(file);
  });
  return files;
}

/**
 * Step 6: `providePrimeNG` gets `provideFxUi()` (replaced when no `primeng/*` import is left anywhere in the
 * workspace; `files` are the files under `path`, only their `.ts` files are edited) and the global stylesheet
 * gets the theme import (only when the run saw PrimeNG code or a `<p-` template, `usedPrimeng`). Runs after the
 * `.ts` rewrite, so the tree already holds the migrated text.
 */
export async function migrateTheme(
  report: MigrationReport,
  tree: Tree,
  files: string[],
  path: string,
  insertTodos: boolean,
  usedPrimeng: boolean,
): Promise<void> {
  const texts = files
    .filter((file) => file.endsWith('.ts'))
    .map((file) => ({ file, text: tree.readText(file) }));
  const keep = workspaceTsFiles(tree).some((file) => hasRemainingPrimeng(tree.readText(file)));
  for (const { file, text } of texts) {
    if (!text.includes('providePrimeNG')) continue;
    const edits = providerEdits(text, keep, insertTodos);
    if (edits.edits.length === 0) continue;
    const recorder = tree.beginUpdate(file);
    applyEdits(recorder, edits.edits);
    tree.commitUpdate(recorder);
    report.add(file, edits.rewrites, edits.todos);
  }
  const templates = files.filter((file) => file.endsWith('.html'));
  if (
    usedPrimeng ||
    texts.some(({ text }) => text.includes('primeng')) ||
    templates.some((file) => tree.readText(file).includes('<p-'))
  ) {
    const styles = await addThemeImport(tree, path, insertTodos);
    for (const { file, todos } of styles.files) report.add(file, { stylesheet: 1 }, todos);
    for (const note of styles.notes)
      report.warn(
        `Theme import not added: ${note}. Add @import '@flxgde/ui/theme.css' to your global stylesheet by hand.`,
      );
  }
}
