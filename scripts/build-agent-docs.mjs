// Generates the markdown docs for AI agents from the showcase (see docs/plans/agent-docs.md).
// Hand-written guides live in projects/ui/resources/guides and are merged in.
// Output (git-ignored), rendered once and written to two targets:
//  - dist/ui/resources/{components,guides}/*.md (npm package; only when dist/ui exists, i.e. after `ng build ui`)
//  - projects/showcase/public/{llms.txt,llms/**} (served by the showcase, see docs/plans/llms-docs.md)
// Runs in prestart / prebuild and in build:ui, or alone with `npm run agent-docs`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import {
  groupApiRows,
  importGroups,
  migrationRowsFor,
  parseBlocks,
  parseMigration,
  parsePageHeader,
} from './search-index-parse.mjs';
import { loadShowcase } from './showcase-sources.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const packageOut = join(root, 'dist/ui/resources');
const showcaseOut = join(root, 'projects/showcase/public');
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
  // Imports (types of the showcase, `ScCode`) cannot be resolved from a data: URL, so they are cut out first.
  const file = ts.createSourceFile('snippets.ts', source, ts.ScriptTarget.ES2022);
  const bare = file.statements
    .filter((node) => !ts.isImportDeclaration(node))
    .map((node) => node.getFullText(file))
    .join('');
  const js = ts.transpileModule(bare, {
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
  const table = (list) =>
    '| Name | Type | Default | Description |\n| --- | --- | --- | --- |\n' +
    list
      .map(
        (r) =>
          `| ${code(r.name)} | ${code(r.type)} | ${code(r.default) || '–'} | ${cell(r.description)} |`,
      )
      .join('\n');
  const level = block.title === 'API' ? '###' : '####';
  const groups = groupApiRows(rows).map((g) => `${level} ${g.title}\n\n${table(g.rows)}`);
  return block.title === 'API'
    ? groups.join('\n\n')
    : [`### ${block.title}`, ...groups].join('\n\n');
}

/** The light and dark token blocks of theme.css, for the theming guide (the page itself only shows swatches). */
function tokenReference() {
  const css = read(join(root, 'projects/ui/styles/theme.css'));
  const blocks = /(\n {2}:root,[\s\S]*?\n {2}\})\n\n(\s*\.dark,[\s\S]*?\n {2}\})/.exec(css);
  if (!blocks) throw new Error('agent docs: token blocks not found in theme.css');
  const dedent = (text) => text.replace(/^ {2}/gm, '').trim();
  return [
    '## Token reference',
    'Every token with its default, from `@flxgde/ui/theme.css` (light, then dark).',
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
      `  **@flxgde/ui:** ${fx}`,
      notes && `  **Notes:** ${notes}`,
    ]
      .filter(Boolean)
      .join('\n')
      .replace(/\\\|/g, '|'),
  );
  return ['## Migrating from PrimeNG', items.join('\n')].join('\n\n');
}

const { nav, apiConsts, pages, symbols } = loadShowcase(root);
const migration = parseMigration(read(join(root, 'docs/MIGRATION.md')));
/** Everything is rendered in memory first; the output folders are only touched when all pages worked. */
const output = new Map();

/** Examples may only import symbols of their own entry points that the page lists in `symbols`. */
function checkSymbols(page, header) {
  const groups = importGroups(header);
  const dir = join(page.dir, 'examples');
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.example.ts'))) {
    const imports = read(join(dir, file)).matchAll(/import\s*\{([^}]*)\}\s*from\s*'([^']+)'/g);
    for (const [, names, from] of imports) {
      const group = groups.find((g) => g.path === from);
      if (!group) continue;
      const missing = names
        .split(',')
        .map((n) => n.trim())
        .filter((n) => n && !group.symbols.includes(n));
      if (missing.length) {
        fail(page.item.path, `${file} imports ${missing.join(', ')} from ${from}, add to symbols`);
      }
    }
  }
}

const indexRows = { components: [], guides: [] };
for (const page of pages) {
  const { item } = page;
  if (item.path === 'theme-designer') continue; // interactive tool page, nothing for agents to read
  const header = parsePageHeader(page.html);
  // The getting-started intro ends with hints for the showcase (search, /llms.txt); cut on purpose, they mean nothing in a package.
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
        ...importGroups(header).map(
          (g) => `- Import from ${code(g.path)}: ${g.symbols.map(code).join(', ')}`,
        ),
      ];
  const sections = [
    `# ${item.label}`,
    ...(isGuide ? [] : [facts.join('\n')]),
    header.intro,
    demos.length ? ['## Examples', ...demos].join('\n\n') : '',
    item.path === 'theming' ? tokenReference() : '',
    apis.length ? ['## API', ...apis].join('\n\n') : '',
    isGuide ? '' : migrationMarkdown(migrationRowsFor(item, nav, migration, symbols)),
  ];
  const folder = isGuide ? 'guides' : 'components';
  output.set(`${folder}/${item.path}.md`, sections.filter(Boolean).join('\n\n') + '\n');
  if (!isGuide) checkSymbols(page, header);
  const summary = header.intro.split(/(?<=\.)\s/)[0];
  indexRows[folder].push({ item, header, summary });
}

// Hand-written guides (projects/ui/resources/guides/*.md) are copied as they are and listed after the generated ones.
const handGuides = join(root, 'projects/ui/resources/guides');
if (existsSync(handGuides)) {
  for (const file of readdirSync(handGuides).filter((f) => f.endsWith('.md'))) {
    const text = read(join(handGuides, file));
    const [, label, body] = /^# (.+)\n+([^]*)$/.exec(text) ?? [];
    if (!label) throw new Error(`agent docs: guides/${file} must start with a "# Title" line`);
    const summary = body.split(/(?<=\.)\s/)[0].replace(/\s+/g, ' ');
    const item = { label, path: file.replace(/\.md$/, '') };
    output.set(`guides/${file}`, text);
    indexRows.guides.push({ item, header: { importPath: '' }, summary });
  }
}

const list = (rows, prefix, withImport) =>
  rows
    .map(({ item, header, summary }) => {
      const facts = withImport
        ? ` Import: ${importGroups(header)
            .map((g) => `${code(g.path)} (${g.symbols.map(code).join(', ')})`)
            .join('; ')}.`
        : '';
      return `- [${item.label}](${prefix}${item.path}.md) – ${summary}${facts}`;
    })
    .join('\n');
const groups = [...new Set(indexRows.components.map((r) => r.item.group))];
const index = [
  '# @flxgde/ui components',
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
output.set('components/index.md', index + '\n');

const missing = nav.filter((i) => i.path !== 'theme-designer' && !index.includes(`${i.path}.md)`));
if (missing.length)
  throw new Error(`agent docs: index misses ${missing.map((i) => i.path).join(', ')}`);
const orphans = migration.filter(
  (row) => !pages.some((p) => migrationRowsFor(p.item, nav, migration, symbols).includes(row)),
);
if (orphans.length) {
  throw new Error(
    `agent docs: MIGRATION.md rows without a page: ${orphans.map((r) => r.fx).join(', ')}`,
  );
}

/** llms.txt in llmstxt.org format: links are relative to the site root (`llms/...`). */
const llmsList = (rows, folder) =>
  rows.map(({ item, summary }) => `- [${item.label}](llms/${folder}/${item.path}.md): ${summary}`);
const llmsIndex = [
  '# @flxgde/ui',
  '> Lightweight, signal-only Angular component library (Angular CDK + Tailwind CSS 4), a replacement for PrimeNG. One secondary entry point per component.',
  '[Best practices](llms/best-practices.md): rules for using the library in an application.',
  ['## Components', ...llmsList(indexRows.components, 'components')].join('\n'),
  ['## Guides', ...llmsList(indexRows.guides, 'guides')].join('\n'),
].join('\n\n');

/** Recreates the `components` and `guides` folders of one target and writes the rendered files into it. */
function writeTarget(dir, files) {
  for (const folder of ['components', 'guides']) {
    rmSync(join(dir, folder), { recursive: true, force: true });
    mkdirSync(join(dir, folder), { recursive: true });
  }
  for (const [file, text] of files) writeFileSync(join(dir, file), text);
}

if (existsSync(join(root, 'dist/ui'))) {
  mkdirSync(packageOut, { recursive: true });
  writeTarget(packageOut, output);
}
rmSync(join(showcaseOut, 'llms'), { recursive: true, force: true });
mkdirSync(join(showcaseOut, 'llms'), { recursive: true });
writeTarget(join(showcaseOut, 'llms'), output);
writeFileSync(
  join(showcaseOut, 'llms/best-practices.md'),
  read(join(root, 'projects/ui/resources/best-practices.md')),
);
writeFileSync(join(showcaseOut, 'llms.txt'), llmsIndex + '\n');
console.log(`agent docs: ${nav.length} pages -> ${showcaseOut.slice(root.length + 1)}/llms`);
