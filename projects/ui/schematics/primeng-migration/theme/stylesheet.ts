import type { Tree } from '@angular-devkit/schematics';
import { dirname, normalize, workspaces } from '@angular-devkit/core';
import { afterLeadingRules } from './leading-rules';

export interface StylesheetResult {
  /** Stylesheets that received the import, with the number of TODO comments written into each. */
  files: { file: string; todos: number }[];
  /** Why a stylesheet was skipped (for the log). */
  notes: string[];
}

const WORKSPACE_FILES = ['/angular.json', '/.angular.json'];
const THEME = '@flxgde/ui/theme.css';

const under = (a: string, b: string): boolean => a === b || a.startsWith(b === '' ? '' : b + '/');
const clean = (p: string): string => normalize('/' + p).replace(/^\/+|\/+$/g, '');

async function readWorkspace(tree: Tree): Promise<workspaces.WorkspaceDefinition | undefined> {
  const file = WORKSPACE_FILES.find((f) => tree.exists(f));
  if (!file) return undefined;
  const host: workspaces.WorkspaceHost = {
    readFile: async (p) => tree.readText(p),
    writeFile: async () => undefined,
    isDirectory: async (p) => !tree.exists(p) && tree.getDir(p).subfiles.length > 0,
    isFile: async (p) => tree.exists(p),
  };
  return (await workspaces.readWorkspace(file, host)).workspace;
}

/**
 * Global stylesheets of the `build` targets of the projects that overlap `path`: `.css` / `.scss` ones
 * (`found`) and `.sass` / `.less` ones (`unsupported`, not edited).
 */
function globalStyles(
  workspace: workspaces.WorkspaceDefinition,
  path: string,
): { found: string[]; unsupported: string[] } {
  const scope = clean(path);
  const found: string[] = [];
  const unsupported: string[] = [];
  for (const project of workspace.projects.values()) {
    const roots = [project.root, project.sourceRoot ?? project.root].map(clean);
    if (!roots.some((root) => under(root, scope) || under(scope, root))) continue;
    const styles = project.targets.get('build')?.options?.['styles'];
    if (!Array.isArray(styles)) continue;
    for (const entry of styles as unknown[]) {
      const input = typeof entry === 'string' ? entry : (entry as { input?: string })?.input;
      const inject =
        typeof entry === 'string' ? true : (entry as { inject?: boolean }).inject !== false;
      if (!input || !inject || input.includes('node_modules/')) continue;
      if (/\.s?css$/.test(input)) found.push(clean(input));
      else if (/\.(sass|less)$/.test(input)) unsupported.push(clean(input));
    }
  }
  return { found: [...new Set(found)], unsupported: [...new Set(unsupported)] };
}

/** Text to insert, and where, for a stylesheet that has no `@flxgde/ui/theme.css` import yet. */
export function themeInsertion(
  source: string,
  file: string,
  insertTodos: boolean,
): { pos: number; text: string } {
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const tailwind = /^[ \t]*@import\s+(?:url\()?['"]tailwindcss['"]\)?[^;\n]*;?[ \t]*(\r?\n)?/m.exec(
    source,
  );
  const lines = [`@import '${THEME}';`];
  const semicolon = tailwind && !/;[ \t]*(\r?\n)?$/.test(tailwind[0]);
  if (insertTodos)
    lines.push(
      "/* TODO(flxg-migration): optional preset: @import '@flxgde/ui/themes/relief.css'; (or soft.css, sharp.css) */",
    );
  if (tailwind) {
    const depth = dirname(normalize(file))
      .split('/')
      .filter((part: string) => part && part !== '.').length;
    const root = depth ? Array(depth).fill('..').join('/') : '.';
    lines.push(
      `@source '${root}/node_modules/@flxgde/ui';`,
      `@source not '${root}/node_modules/@flxgde/ui/resources';`,
    );
  } else if (insertTodos) {
    lines.push(
      "/* TODO(flxg-migration): @flxgde/ui needs Tailwind CSS 4: add @import 'tailwindcss'; before the theme import and @source '<path>/node_modules/@flxgde/ui'; (see the @flxgde/ui README). */",
    );
  }
  const block = lines.join(eol) + eol;
  if (tailwind && semicolon) {
    // `@import 'tailwindcss'` without `;`: close the statement before our import follows.
    const content = tailwind[0].replace(/[ \t]*\r?\n?$/, '');
    const text = `;${eol}${lines.join(eol)}${tailwind[1] ? '' : eol}`;
    return { pos: tailwind.index + content.length, text };
  }
  if (tailwind) {
    const end = tailwind.index + tailwind[0].length;
    return { pos: end, text: (tailwind[1] ? '' : eol) + block };
  }
  const pos = afterLeadingRules(source);
  const lineEnd = pos === 0 || /\n$/.test(source.slice(0, pos));
  return { pos, text: (lineEnd ? '' : eol) + block };
}

/** Adds the theme import to the global stylesheets of the matching projects (once per file). */
export async function addThemeImport(
  tree: Tree,
  path: string,
  insertTodos: boolean,
): Promise<StylesheetResult> {
  const result: StylesheetResult = { files: [], notes: [] };
  const workspace = await readWorkspace(tree);
  if (!workspace) return { ...result, notes: ['no angular.json found'] };
  const { found: files, unsupported } = globalStyles(workspace, path);
  if (files.length === 0)
    return {
      ...result,
      notes: [
        unsupported.length
          ? `only .sass/.less global stylesheets found (${unsupported.join(', ')})`
          : 'no global stylesheet (build target `styles`) found',
      ],
    };
  if (unsupported.length)
    result.notes.push(`.sass/.less global stylesheets skipped (${unsupported.join(', ')})`);
  for (const file of files) {
    const full = '/' + file;
    if (!tree.exists(full)) {
      result.notes.push(`${file} not found`);
      continue;
    }
    const source = tree.readText(full);
    if (source.includes(THEME)) continue;
    const { pos, text } = themeInsertion(source, file, insertTodos);
    const recorder = tree.beginUpdate(full);
    recorder.insertLeft(pos, text);
    tree.commitUpdate(recorder);
    result.files.push({ file, todos: text.split('TODO(flxg-migration)').length - 1 });
  }
  return result;
}
