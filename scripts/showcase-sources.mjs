// Reads the showcase sources shared by the build scripts (search index, agent docs).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  parseApiFields,
  parseApiRowsOf,
  parseNav,
  parsePageHeader,
} from './search-index-parse.mjs';

const read = (file) => readFileSync(file, 'utf8');

/** Non-spec `.ts` files of a page folder (examples live in a subfolder and are not included). */
const sourceFiles = (dir) =>
  readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'));

/**
 * `{ app, nav, apiConsts, pages, symbols }`: the navigation, all API constants (spreads resolved across files),
 * `symbols` (`{ path: string[] }`, the `symbols` of every `<sc-page>`) and per page
 * `{ item, dir, html, files, pageSource, fields }` (`fields`: component field -> `*_API` constant).
 */
export function loadShowcase(root) {
  const app = join(root, 'projects/showcase/src/app');
  const nav = parseNav(read(join(app, 'navigation.ts')));
  const pages = nav.map((item) => {
    const dir = join(app, 'pages', item.path);
    const htmlFile = readdirSync(dir).find((f) => f.endsWith('-page.html'));
    if (!htmlFile) throw new Error(`No *-page.html in pages/${item.path}`);
    const html = read(join(dir, htmlFile));
    const files = Object.fromEntries(sourceFiles(dir).map((f) => [f, read(join(dir, f))]));
    const pageSource = Object.values(files).join('\n') + html;
    return { item, dir, html, files, pageSource, fields: parseApiFields(pageSource) };
  });
  const apiSources = [read(join(app, 'shared/option-api.ts'))];
  for (const page of pages) apiSources.push(...Object.values(page.files));
  const symbols = Object.fromEntries(
    pages.map((p) => [
      p.item.path,
      (parsePageHeader(p.html).symbols ?? '').split(/,\s*|\s+·\s+/).filter(Boolean),
    ]),
  );
  return { app, nav, apiConsts: parseApiRowsOf(apiSources), pages, symbols };
}
