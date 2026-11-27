import type { Tree } from '@angular-devkit/schematics';
import { applyEdits } from '../ts/edit';
import { hasRemainingPrimeng } from './remaining';
import { providerEdits } from './provider-edits';
import { addThemeImport } from './stylesheet';

export interface ThemeMigrationResult {
  changed: number;
  rewrites: number;
  todos: number;
  warnings: string[];
}

/**
 * Step 6: `providePrimeNG` gets `provideFxUi()` (replaced when no `primeng/*` import is left in `tsFiles`)
 * and the global stylesheet gets the theme import (only when the run saw PrimeNG code, `usedPrimeng`). Runs after the `.ts` rewrite, on the migrated text.
 */
export async function migrateTheme(
  tree: Tree,
  tsFiles: string[],
  path: string,
  insertTodos: boolean,
  usedPrimeng: boolean,
): Promise<ThemeMigrationResult> {
  const result: ThemeMigrationResult = { changed: 0, rewrites: 0, todos: 0, warnings: [] };
  const texts = tsFiles.map((file) => ({ file, text: tree.readText(file) }));
  const keep = texts.some(({ text }) => hasRemainingPrimeng(text));
  for (const { file, text } of texts) {
    if (!text.includes('providePrimeNG')) continue;
    const edits = providerEdits(text, keep, insertTodos);
    if (edits.edits.length === 0) continue;
    const recorder = tree.beginUpdate(file);
    applyEdits(recorder, edits.edits);
    tree.commitUpdate(recorder);
    result.changed++;
    result.rewrites += edits.rewrites;
    result.todos += edits.todos;
  }
  if (usedPrimeng || texts.some(({ text }) => text.includes('primeng'))) {
    const styles = await addThemeImport(tree, path, insertTodos);
    result.changed += styles.files.length;
    result.rewrites += styles.files.length;
    result.warnings = styles.notes.map(
      (note) =>
        `Theme import not added: ${note}. Add @import '@flxg/ui/theme.css' to your global stylesheet by hand.`,
    );
  }
  return result;
}
