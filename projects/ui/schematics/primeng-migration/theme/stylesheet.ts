import type { Tree } from '@angular-devkit/schematics';
import { dirname, normalize, workspaces } from '@angular-devkit/core';

export interface StylesheetResult {
  /** Stylesheets that received the import. */
  files: string[];
  /** Why a stylesheet was skipped (for the log). */
  notes: string[];
}

const WORKSPACE_FILES = ['/angular.json', '/.angular.json'];
const THEME = '@flxg/ui/theme.css';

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

/** Global stylesheets (`.css` / `.scss`) of the `build` targets of the projects that overlap `path`. */
function globalStyles(workspace: workspaces.WorkspaceDefinition, path: string): string[] {
  const scope = clean(path);
  const found: string[] = [];
  for (const project of workspace.projects.values()) {
    const roots = [project.root, project.sourceRoot ?? project.root].map(clean);
    if (!roots.some((root) => under(root, scope) || under(scope, root))) continue;
    const styles = project.targets.get('build')?.options?.['styles'];
    if (!Array.isArray(styles)) continue;
    for (const entry of styles as unknown[]) {
      const input = typeof entry === 'string' ? entry : (entry as { input?: string })?.input;
      const inject =
        typeof entry === 'string' ? true : (entry as { inject?: boolean }).inject !== false;
      if (input && inject && /\.s?css$/.test(input) && !input.includes('node_modules/'))
        found.push(clean(input));
    }
  }
  return [...new Set(found)];
}

/** Text to insert, and where, for a stylesheet that has no `@flxg/ui/theme.css` import yet. */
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
  if (insertTodos)
    lines.push(
      "/* TODO(flxg-migration): optional preset: @import '@flxg/ui/themes/relief.css'; (or soft.css, sharp.css) */",
    );
  if (tailwind) {
    const depth = dirname(normalize(file))
      .split('/')
      .filter((part: string) => part && part !== '.').length;
    const root = depth ? Array(depth).fill('..').join('/') : '.';
    lines.push(
      `@source '${root}/node_modules/@flxg/ui';`,
      `@source not '${root}/node_modules/@flxg/ui/resources';`,
    );
  } else if (insertTodos) {
    lines.push(
      "/* TODO(flxg-migration): @flxg/ui needs Tailwind CSS 4: add @import 'tailwindcss'; before the theme import and @source '<path>/node_modules/@flxg/ui'; (see the @flxg/ui README). */",
    );
  }
  const block = lines.join(eol) + eol;
  if (tailwind) {
    const end = tailwind.index + tailwind[0].length;
    return { pos: end, text: (tailwind[1] ? '' : eol) + block };
  }
  const head = /^(?:[ \t]*(?:@charset[^;]*;|@use[^;]*;)[ \t]*\r?\n)*/.exec(source)![0];
  return { pos: head.length, text: block };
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
  const files = globalStyles(workspace, path);
  if (files.length === 0)
    return { ...result, notes: ['no global stylesheet (build target `styles`) found'] };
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
    result.files.push(file);
  }
  return result;
}
