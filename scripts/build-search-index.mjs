// Generates the docs search index for the showcase (git-ignored, rebuilt by prestart / prebuild).
// Output: projects/showcase/public/search-index.json, fetched by the app at startup.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkExamples } from './check-examples.mjs';
import {
  nameTerms,
  parseApiFields,
  parseApiRowsOf,
  parseNav,
  parseSections,
} from './search-index-parse.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = join(root, 'projects/showcase/src/app');
const out = join(root, 'projects/showcase/public/search-index.json');
const read = (file) => readFileSync(file, 'utf8');
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

const nav = parseNav(read(join(app, 'navigation.ts')));
checkExamples(join(app, 'pages'));

// API constants of all page sources and shared/option-api.ts (spreads resolve across files).
const sourceFiles = (dir) =>
  readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'));
const apiSources = [read(join(app, 'shared/option-api.ts'))];
for (const item of nav) {
  const dir = join(app, 'pages', item.path);
  for (const file of sourceFiles(dir)) apiSources.push(read(join(dir, file)));
}
const apiConsts = parseApiRowsOf(apiSources);

/** PrimeNG names per migration row: `p-select`, `pTooltip`, `DialogService`, … */
function primeNames(cell) {
  const found = [
    ...cell.matchAll(/<(p-[\w-]+)/g),
    ...cell.matchAll(/\b(p[A-Z]\w+)/g),
    ...cell.matchAll(/\b([A-Z]\w*(?:Service|Ref|Config))\b/g),
  ];
  return [...new Set(found.map((m) => m[1]))];
}

/** Rows: { prime: string[], fx: string } where fx is the first @flxg/ui token of the row. */
const migration = read(join(root, 'docs/MIGRATION.md'))
  .split('\n')
  .filter((line) => line.startsWith('| `'))
  .map((line) => line.split(/(?<!\\)\|/))
  .map((cells) => ({
    prime: primeNames(cells[1] ?? ''),
    fx:
      /<(fx-[\w-]+)|\b(Fx[A-Z]\w+)|\b(fx[A-Z]\w+)/
        .exec(cells[2] ?? '')
        ?.slice(1)
        .find(Boolean) ?? '',
  }))
  .filter((row) => row.prime.length && row.fx);

/** Keys a page is known by: its path and the words of its label ("Tag & Badge" -> tag, badge). */
const pageKeys = (item) => [
  ...new Set([
    norm(item.path),
    ...item.label
      .split(/\s+/)
      .map(norm)
      .filter((w) => w.length >= 3),
  ]),
];

/** A migration row belongs to the page with the longest key that prefixes its first fx token. */
function primeKeywords(item) {
  const keys = pageKeys(item);
  const best = (token) =>
    Math.max(
      0,
      ...nav.flatMap((i) =>
        pageKeys(i)
          .filter((k) => token.startsWith(k))
          .map((k) => k.length),
      ),
    );
  return migration
    .filter((row) => {
      const token = norm(row.fx.replace(/^fx-?/i, ''));
      const own = Math.max(0, ...keys.filter((k) => token.startsWith(k)).map((k) => k.length));
      return own > 0 && own === best(token);
    })
    .flatMap((row) => row.prime);
}

const entries = [];
for (const item of nav) {
  const dir = join(app, 'pages', item.path);
  const htmlFile = readdirSync(dir).find((f) => f.endsWith('-page.html'));
  if (!htmlFile) throw new Error(`No *-page.html in pages/${item.path}`);
  const html = read(join(dir, htmlFile));
  const pageSource =
    sourceFiles(dir)
      .map((f) => read(join(dir, f)))
      .join('\n') + html;
  const sections = parseSections(html);
  if (!sections.length) throw new Error(`pages/${item.path} has no sc-demo / sc-api sections`);
  const fields = parseApiFields(pageSource);
  const path = `/${item.path}`;

  entries.push({
    id: `page:${item.path}`,
    kind: 'page',
    label: item.label,
    description: item.group,
    path,
    fragment: '',
    keywords: [...new Set([item.path, item.group, ...primeKeywords(item)])],
  });
  for (const section of sections) {
    entries.push({
      id: `section:${item.path}:${section.id}`,
      kind: 'section',
      label: `${item.label} › ${section.title}`,
      description: '',
      path,
      fragment: section.id,
      keywords: [item.label],
    });
    if (section.kind !== 'api') continue;
    const rows = apiConsts[fields[section.rows]];
    if (!rows) throw new Error(`pages/${item.path}: no API rows for [rows]="${section.rows}"`);
    for (const row of rows) {
      entries.push({
        id: `api:${item.path}:${section.id}:${row.name}`,
        kind: 'api',
        label: `${item.label} › ${row.name}`,
        description: row.description.replace(/`/g, ''),
        path,
        fragment: section.id,
        keywords: [item.label, ...nameTerms(row.name)],
      });
    }
  }
}

writeFileSync(out, JSON.stringify(entries));
console.log(`search index: ${entries.length} entries -> ${out.slice(root.length + 1)}`);
if (!existsSync(out)) throw new Error('search index was not written');
