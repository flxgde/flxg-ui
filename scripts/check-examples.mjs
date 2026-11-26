// Build-time consistency check for showcase examples (see docs/plans/showcase-examples.md):
// - every `example="page/name"` of a page template needs `pages/page/examples/name.example.ts`,
// - every `*.example.ts` must be used by a page,
// - every page folder with an `examples/` dir needs its asset entry in angular.json (and vice versa), because the
//   dev server serves the files from there as `examples/<page>/<name>.example.ts`.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const SUFFIX = '.example.ts';
const PAGES = 'projects/showcase/src/app/pages';

/** Throws with all problems found. `root` is the repository root. */
export function checkExamples(root) {
  const pagesDir = join(root, PAGES);
  const used = new Set();
  const problems = [];
  const pages = readdirSync(pagesDir, { withFileTypes: true }).filter((e) => e.isDirectory());

  for (const page of pages) {
    const dir = join(pagesDir, page.name);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('-page.html'))) {
      const html = readFileSync(join(dir, file), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
      for (const [, path] of html.matchAll(/(?:^|\s)example="([^"]*)"/g)) {
        const [pageName, name] = path.split('/');
        used.add(path);
        const target = join(pagesDir, pageName, 'examples', `${name}${SUFFIX}`);
        if (!path) problems.push(`${page.name}/${file}: empty example=""`);
        else if (!name || !existsSync(target)) {
          problems.push(
            `${page.name}/${file}: example="${path}" has no file ${relative(root, target)}`,
          );
        }
      }
    }
    const examples = join(dir, 'examples');
    if (!existsSync(examples)) continue;
    for (const file of readdirSync(examples).filter((f) => f.endsWith(SUFFIX))) {
      const path = `${page.name}/${file.slice(0, -SUFFIX.length)}`;
      if (!used.has(path))
        problems.push(
          `${relative(root, join(examples, file))} is not referenced by any example="${path}"`,
        );
    }
  }

  const angular = JSON.parse(readFileSync(join(root, 'angular.json'), 'utf8'));
  const assets = angular.projects.showcase.architect.build.options.assets;
  const entries = assets.filter((a) => typeof a === 'object' && a.output?.startsWith('examples/'));
  const entry = (name) => ({
    glob: `*${SUFFIX}`,
    input: `${PAGES}/${name}/examples`,
    output: `examples/${name}`,
  });
  for (const page of pages.filter((p) => existsSync(join(pagesDir, p.name, 'examples')))) {
    const want = entry(page.name);
    if (
      !entries.some(
        (a) => a.glob === want.glob && a.input === want.input && a.output === want.output,
      )
    ) {
      problems.push(
        `pages/${page.name}/examples has no asset entry in angular.json (projects.showcase.architect.build.options.assets), add:\n  ${JSON.stringify(want)}`,
      );
    }
  }
  for (const a of entries) {
    if (!existsSync(join(root, a.input))) {
      problems.push(`angular.json asset entry points to a missing folder: ${a.input}`);
    }
  }

  if (problems.length)
    throw new Error(`Showcase examples are inconsistent:\n- ${problems.join('\n- ')}`);
}
