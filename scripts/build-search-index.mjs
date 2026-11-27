// Generates the docs search index for the showcase (git-ignored, rebuilt by prestart / prebuild).
// Output: projects/showcase/public/search-index.json, fetched by the app at startup.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkExamples } from './check-examples.mjs';
import { checkThemeTokens } from './check-theme-tokens.mjs';
import {
  migrationRowsFor,
  nameTerms,
  parseMigration,
  parseSections,
} from './search-index-parse.mjs';
import { loadShowcase } from './showcase-sources.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'projects/showcase/public/search-index.json');
const read = (file) => readFileSync(file, 'utf8');

const { nav, apiConsts, pages, symbols } = loadShowcase(root);
checkExamples(root);
checkThemeTokens(root);

const migration = parseMigration(read(join(root, 'docs/MIGRATION.md')));
/** PrimeNG names of the migration rows that belong to a page. */
const primeKeywords = (item) =>
  migrationRowsFor(item, nav, migration, symbols).flatMap((row) => row.prime);

const entries = [];
for (const { item, html, fields } of pages) {
  const sections = parseSections(html);
  if (!sections.length) throw new Error(`pages/${item.path} has no sc-demo / sc-api sections`);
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
        fragment: `${section.id}-${row.kind}`,
        keywords: [item.label, ...nameTerms(row.name)],
      });
    }
  }
}

writeFileSync(out, JSON.stringify(entries));
console.log(`search index: ${entries.length} entries -> ${out.slice(root.length + 1)}`);
if (!existsSync(out)) throw new Error('search index was not written');
