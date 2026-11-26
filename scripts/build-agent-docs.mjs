// Generates the markdown docs for AI agents from the showcase (see docs/plans/agent-docs.md).
// Output (git-ignored, part of the npm package): dist/ui/resources/{components,guides}/*.md
// Run after `ng build ui` (npm run build:ui does) or alone with `npm run agent-docs`.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import {
  migrationRowsFor,
  parseBlocks,
  parseMigration,
  parsePageHeader,
} from './search-index-parse.mjs';
import { loadShowcase } from './showcase-sources.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist/ui/resources');
const read = (file) => readFileSync(file, 'utf8');
/** Language order of `ScCode` (mirrors SC_LANGS in the showcase's shared/code.ts). */
const LANGS = ['html', 'ts', 'css', 'bash'];
const fail = (page, message) => {
  throw new Error(`agent docs: pages/${page}: ${message}`);
};
const cell = (text) => text.replace(/\|/g, '\\|');
const code = (text) => (text ? `\`${cell(text)}\`` : '');

/** Evaluates the exports of a TypeScript source (used for the `ScCode` constants of snippet files). */
async function evaluate(source) {
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
}

/** Resolves a `[code]="field.path"` binding to the `ScCode` object of the page's component. */
async function resolveCode(page, expression) {
  const [field, ...path] = expression.split('.');
  const constant = new RegExp(String.raw`\b${field}\s*=\s*([A-Z][A-Z0-9_]*)\b`).exec(
    page.pageSource,
  )?.[1];
  const file = Object.values(page.files).find((src) =>
    new RegExp(String.raw`export const ${constant}\b`).test(src),
  );
  if (!constant || !file) fail(page.item.path, `cannot resolve [code]="${expression}"`);
  let value = (await evaluate(file))[constant];
  for (const key of path) value = value?.[key];
  if (!value || typeof value !== 'object')
    fail(page.item.path, `[code]="${expression}" is no ScCode`);
  return value;
}

const fenced = (lang, source) => `\`\`\`${lang}\n${source.trimEnd()}\n\`\`\``;

async function demoMarkdown(page, block) {
  const parts = [`### ${block.title}`];
  if (block.description) parts.push(block.description);
  if (block.example) {
    const [name, file] = block.example.split('/');
    const path = join(page.dir, '..', name, 'examples', `${file}.example.ts`);
    if (!existsSync(path)) fail(page.item.path, `example "${block.example}" has no file`);
    parts.push(fenced('ts', read(path)));
  } else if (block.code) {
    const snippets = await resolveCode(page, block.code);
    for (const lang of LANGS.filter((l) => snippets[l])) parts.push(fenced(lang, snippets[lang]));
  } else {
    return ''; // live-only demo without source (e.g. the color swatches of the theming page)
  }
  return parts.join('\n\n');
}

function apiMarkdown(page, block, apiConsts) {
  const rows = apiConsts[page.fields[block.rows]];
  if (!rows) fail(page.item.path, `no API rows for [rows]="${block.rows}"`);
  const lines = rows.map(
    (r) =>
      `| ${code(r.name)} | ${code(r.type)} | ${code(r.default) || '–'} | ${cell(r.description)} |`,
  );
  const table =
    '| Name | Type | Default | Description |\n| --- | --- | --- | --- |\n' + lines.join('\n');
  return block.title === 'API' ? table : [`### ${block.title}`, table].join('\n\n');
}

/** The light and dark token blocks of theme.css, for the theming guide (the page itself only shows swatches). */
function tokenReference() {
  const css = read(join(root, 'projects/ui/styles/theme.css'));
  const blocks = /(\n {2}:root,[\s\S]*?\n {2}\})\n\n(\s*\.dark,[\s\S]*?\n {2}\})/.exec(css);
  if (!blocks) throw new Error('agent docs: token blocks not found in theme.css');
  const dedent = (text) => text.replace(/^ {2}/gm, '').trim();
  return [
    '## Token reference',
    'Every token with its default, from `@flxg/ui/theme.css` (light, then dark).',
    fenced('css', dedent(blocks[1])),
    fenced('css', dedent(blocks[2])),
  ].join('\n\n');
}

/** Drops milestone leftovers such as "(M6 step 3)" or "(config mode: steps 1+)" from a migration cell. */
const cleanCell = (text) =>
  text.replace(/\s*\((?:M\d+ )?steps? [^)]*\)|\s*\(config mode: [^)]*\)/g, '');

function migrationMarkdown(rows) {
  if (!rows.length) return '';
  const items = rows.map(({ cells: [prime, fx, notes] }) =>
    [
      `- **PrimeNG:** ${cleanCell(prime)}`,
      `  **@flxg/ui:** ${fx}`,
      notes && `  **Notes:** ${notes}`,
    ]
      .filter(Boolean)
      .join('\n')
      .replace(/\\\|/g, '|'),
  );
  return ['## Migrating from PrimeNG', items.join('\n')].join('\n\n');
}

const { nav, apiConsts, pages } = loadShowcase(root);
const migration = parseMigration(read(join(root, 'docs/MIGRATION.md')));
if (!existsSync(join(root, 'dist/ui'))) {
  throw new Error('agent docs: dist/ui is missing, run `npm run build:ui` first');
}
for (const folder of ['components', 'guides']) {
  rmSync(join(out, folder), { recursive: true, force: true });
  mkdirSync(join(out, folder), { recursive: true });
}

const indexRows = { components: [], guides: [] };
for (const page of pages) {
  const { item } = page;
  const header = parsePageHeader(page.html);
  // The getting-started intro ends with a hint for the showcase's search; it means nothing in a package.
  header.intro = header.intro.replace(/\s*Press `?Ctrl.*$/, '').replace(/\s*Press Ctrl.*$/, '');
  const isGuide = !header.importPath;
  if (!header.intro) fail(item.path, 'no <span intro>');
  const blocks = parseBlocks(page.html);
  const demos = (
    await Promise.all(blocks.filter((b) => b.kind === 'demo').map((b) => demoMarkdown(page, b)))
  ).filter(Boolean);
  const apis = blocks.filter((b) => b.kind === 'api').map((b) => apiMarkdown(page, b, apiConsts));
  if (!isGuide && !apis.length) fail(item.path, 'no <sc-api> section');

  const facts = isGuide
    ? [`Guide · ${item.group}`]
    : [
        `- Group: ${item.group}`,
        `- Import from: ${header.importPath.split(' · ').map(code).join(', ')}`,
        `- Symbols: ${header.symbols.split(', ').map(code).join(', ')}`,
      ];
  const sections = [
    `# ${item.label}`,
    ...(isGuide ? [] : [facts.join('\n')]),
    header.intro,
    demos.length ? ['## Examples', ...demos].join('\n\n') : '',
    item.path === 'theming' ? tokenReference() : '',
    apis.length ? ['## API', ...apis].join('\n\n') : '',
    isGuide ? '' : migrationMarkdown(migrationRowsFor(item, nav, migration)),
  ];
  const folder = isGuide ? 'guides' : 'components';
  writeFileSync(join(out, folder, `${item.path}.md`), sections.filter(Boolean).join('\n\n') + '\n');
  const summary = header.intro.split(/(?<=\.)\s/)[0];
  indexRows[folder].push({ item, header, summary });
}

const list = (rows, prefix, withImport) =>
  rows
    .map(
      ({ item, header, summary }) =>
        `- [${item.label}](${prefix}${item.path}.md)${withImport ? ` (${header.importPath.split(' · ').map(code).join(', ')})` : ''} – ${summary}`,
    )
    .join('\n');
const groups = [...new Set(indexRows.components.map((r) => r.item.group))];
const index = [
  '# @flxg/ui components',
  'One page per component with import path, examples, API and PrimeNG migration notes. Best practices: `../best-practices.md`.',
  ...groups.map((g) =>
    [
      `## ${g}`,
      list(
        indexRows.components.filter((r) => r.item.group === g),
        '',
        true,
      ),
    ].join('\n\n'),
  ),
  ['## Guides', list(indexRows.guides, '../guides/', false)].join('\n\n'),
].join('\n\n');
writeFileSync(join(out, 'components/index.md'), index + '\n');

const missing = nav.filter((i) => !index.includes(`${i.path}.md)`));
if (missing.length)
  throw new Error(`agent docs: index misses ${missing.map((i) => i.path).join(', ')}`);
console.log(`agent docs: ${nav.length} pages -> ${out.slice(root.length + 1)}`);
