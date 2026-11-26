// Build-time consistency check for showcase examples (see docs/plans/showcase-examples.md):
// every `example="page/name"` of a page template needs `pages/page/examples/name.example.ts`,
// and every `*.example.ts` must be used by a page.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const SUFFIX = '.example.ts';

/** Throws with all problems found in `pagesDir` (projects/showcase/src/app/pages). */
export function checkExamples(pagesDir) {
  const used = new Set();
  const problems = [];
  const pages = readdirSync(pagesDir, { withFileTypes: true }).filter((e) => e.isDirectory());

  for (const page of pages) {
    const dir = join(pagesDir, page.name);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('-page.html'))) {
      const html = readFileSync(join(dir, file), 'utf8');
      for (const [, path] of html.matchAll(/(?:^|\s)example="([^"]+)"/g)) {
        const [pageName, name] = path.split('/');
        used.add(path);
        const target = join(pagesDir, pageName, 'examples', `${name}${SUFFIX}`);
        if (!name || !existsSync(target)) {
          problems.push(`${page.name}/${file}: example="${path}" has no file ${target}`);
        }
      }
    }
  }

  for (const page of pages) {
    const dir = join(pagesDir, page.name, 'examples');
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith(SUFFIX))) {
      const path = `${page.name}/${file.slice(0, -SUFFIX.length)}`;
      if (!used.has(path))
        problems.push(`${dir}/${file} is not referenced by any example="${path}"`);
    }
  }

  if (problems.length)
    throw new Error(`Showcase examples are inconsistent:\n- ${problems.join('\n- ')}`);
}
