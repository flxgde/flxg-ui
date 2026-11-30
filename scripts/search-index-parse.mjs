// Pure parsers for the docs search index (no file access, see build-search-index.mjs).
// They only understand the known shapes of the showcase sources and throw on anything else.

/** Same algorithm as `slugify` in projects/showcase/src/app/shared/section.ts (a spec compares both). */
export function slugify(text) {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');

/** API groups of the showcase (`API_KINDS` in shared/api-groups.ts), in display order. */
export const API_KINDS = [
  { kind: 'input', title: 'Inputs' },
  { kind: 'output', title: 'Outputs' },
  { kind: 'method', title: 'Methods' },
  { kind: 'property', title: 'Properties' },
  { kind: 'template', title: 'Templates' },
  { kind: 'css', title: 'CSS variables' },
];

/** Rows by group in display order; empty groups are left out. */
export function groupApiRows(rows) {
  return API_KINDS.map(({ kind, title }) => ({
    kind,
    title,
    rows: rows.filter((r) => r.kind === kind),
  })).filter((g) => g.rows.length);
}

/** String literal pattern (single, double or backtick quotes); `group` = number of its own quote group. */
const str = (g) => `(['"\`])((?:\\\\.|(?!\\${g})[^\\\\])*)\\${g}`;

const unescape = (s) => s.replace(/\\(.)/g, '$1');

/** `NAV` entries of navigation.ts. */
export function parseNav(source) {
  const re = new RegExp(
    String.raw`\{\s*path:\s*${str(1)},\s*label:\s*${str(3)},\s*group:\s*${str(5)}\s*\}`,
    'g',
  );
  const items = [...source.matchAll(re)].map((m) => ({
    path: m[2],
    label: unescape(m[4]),
    group: m[6],
  }));
  if (!items.length) throw new Error('No NAV entries found in navigation.ts');
  return items;
}

/**
 * `<sc-demo title="…">` and `<sc-api [title] [rows]="field">` of a page template.
 * Returns `{ kind, title, id, rows? }`; `rows` is the component field bound to `[rows]`.
 */
export function parseSections(html) {
  const tagRe = /<sc-(demo|api)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  return [...html.matchAll(tagRe)].map(([, kind, attrs]) => {
    const title = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/.exec(attrs);
    const text = decode(title ? (title[1] ?? title[2]) : kind === 'api' ? 'API' : '');
    if (!text || text.includes('{{') || /\s\[title\]/.test(attrs)) {
      throw new Error(`<sc-${kind}> needs a static title attribute, found: ${attrs.trim()}`);
    }
    const rows = /\[rows\]="(\w+)"/.exec(attrs)?.[1];
    if (kind === 'api' && !rows) throw new Error(`<sc-api "${text}"> has no [rows]="field"`);
    return { kind, title: text, id: slugify(text), rows };
  });
}

/** Maps `field = SOME_API` assignments of a page class to the constant name. */
export function parseApiFields(source) {
  return Object.fromEntries(
    [...source.matchAll(/\b(\w+)\s*=\s*([A-Z][A-Z_]*_API)\b/g)].map((m) => [m[1], m[2]]),
  );
}

/**
 * Rows of every `export const X_API: ApiRow[] = [ … ];` in the given sources. Spreads (`...OPTION_API`) are
 * resolved against all constants of all sources (and `known`), independent of file or declaration order.
 * Returns `{ NAME: [{ kind, name, type, default?, description }] }`.
 */
export function parseApiRowsOf(sources, known = {}) {
  const bodies = {};
  const constRe = /export const (\w+_API)\b[^=]*=\s*\[([\s\S]*?)\n\];/g;
  for (const source of sources) {
    for (const [, name, body] of source.matchAll(constRe)) bodies[name] = body;
  }
  const result = {};
  const resolving = new Set();
  const resolve = (constName) => {
    if (result[constName]) return result[constName];
    if (resolving.has(constName)) throw new Error(`${constName}: circular spread`);
    resolving.add(constName);
    const rows = [];
    let kind = '';
    const tokenRe = new RegExp(
      String.raw`\.\.\.(\w+)|\bkind:\s*'(\w+)'|\bname:\s*${str(3)}|\bdescription:\s*${str(5)}|\btype:\s*${str(7)}|\bdefault:\s*${str(9)}`,
      'g',
    );
    for (const m of bodies[constName].matchAll(tokenRe)) {
      if (m[1]) {
        const spread = m[1] in bodies ? resolve(m[1]) : known[m[1]];
        if (!spread) throw new Error(`${constName}: unknown spread ...${m[1]}`);
        rows.push(...spread);
      } else if (m[2]) {
        kind = m[2];
      } else if (m[3]) {
        if (!API_KINDS.some((k) => k.kind === kind)) {
          throw new Error(`${constName}: row "${m[4]}" has no valid kind (got "${kind}")`);
        }
        rows.push({ kind, name: unescape(m[4]), type: '', description: '' });
        kind = '';
      } else if (m[5]) {
        rows[rows.length - 1].description = unescape(m[6]);
      } else if (m[7]) {
        rows[rows.length - 1].type = unescape(m[8]);
      } else {
        rows[rows.length - 1].default = unescape(m[10]);
      }
    }
    if (!rows.length) throw new Error(`${constName} has no rows`);
    resolving.delete(constName);
    return (result[constName] = rows);
  };
  for (const name of Object.keys(bodies)) resolve(name);
  return result;
}

/** Single-source variant of `parseApiRowsOf`; spreads of other files come from `known`. */
export function parseApiRows(source, known = {}) {
  return parseApiRowsOf([source], known);
}

/** Splits `a / b`, strips `[(value)]` brackets: search terms for an API row name. */
export function nameTerms(name) {
  const terms = name.split(/\s+\/\s+/).map((t) => t.replace(/^\[\(?|\)?\]$/g, ''));
  return [...new Set([name, ...terms])];
}

/** Rows of `docs/MIGRATION.md`: `{ prime: string[], fx: string, tokens: string[], cells: [primeNg, fx, notes] }` (`tokens`: all @flxgde/ui names of the row, `fx` the first). */
export function parseMigration(markdown) {
  const primeNames = (cell) => {
    const found = [
      ...cell.matchAll(/<(p-[\w-]+)/g),
      ...cell.matchAll(/\b(p[A-Z]\w+)/g),
      ...cell.matchAll(/\b([A-Z]\w*(?:Service|Ref|Config))\b/g),
    ];
    return [...new Set(found.map((m) => m[1]))];
  };
  return markdown
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) => line.split(/(?<!\\)\|/).map((cell) => cell.trim()))
    .map((parts) => {
      const tokens = [
        ...(parts[2] ?? '').matchAll(/<(fx-[\w-]+)|\b(Fx[A-Z]\w+)|\b(fx[A-Z]\w+)/g),
      ].map((m) => m.slice(1).find(Boolean));
      return {
        prime: primeNames(parts[1] ?? ''),
        fx: tokens[0] ?? '',
        tokens: [...new Set(tokens)],
        cells: [parts[1] ?? '', parts[2] ?? '', parts[3] ?? ''],
      };
    })
    .filter((row) => row.prime.length && row.fx);
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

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

/** `fx-icon-field`, `FxIconField` and `fxIconField` all become `iconfield`. */
const fxKey = (name) => norm(name.replace(/^fx-?/i, ''));

/**
 * Migration rows that belong to a page. A row belongs to the pages whose `symbols` (`{ path: string[] }`, the
 * `symbols` of `<sc-page>`) contain the first @flxgde/ui name of the row that is a symbol at all (kebab-case selector
 * and class name compare equal: `fx-icon-field` / `FxIconField`). Rows with no such name (directives without a
 * symbol) fall back to the page with the longest key that prefixes the first name. `nav` is the full navigation
 * (see `parseNav`), `migration` the result of `parseMigration`.
 */
export function migrationRowsFor(item, nav, migration, symbols) {
  const keys = pageKeys(item);
  const owners = (row) => {
    for (const token of row.tokens) {
      const key = fxKey(token);
      const paths = nav
        .filter((i) => (symbols[i.path] ?? []).some((symbol) => fxKey(symbol) === key))
        .map((i) => i.path);
      if (paths.length) return paths;
    }
    return null;
  };
  const best = (token) =>
    Math.max(
      0,
      ...nav.flatMap((i) =>
        pageKeys(i)
          .filter((k) => token.startsWith(k))
          .map((k) => k.length),
      ),
    );
  return migration.filter((row) => {
    const exact = owners(row);
    if (exact) return exact.includes(item.path);
    const token = fxKey(row.fx);
    const own = Math.max(0, ...keys.filter((k) => token.startsWith(k)).map((k) => k.length));
    return own > 0 && own === best(token);
  });
}

/** Plain text of template markup: `{{ 'x' }}` becomes x, `<code>` backticks; other tags and `{{ }}` go, entities are decoded. */
export function plainText(html) {
  return decode(
    html
      .replace(/\{\{\s*'([^']*)'\s*\}\}/g, '$1')
      .replace(/<code\s*>([\s\S]*?)<\/code\s*>/g, '`$1`')
      .replace(/<[^>]+>/g, '')
      .replace(/\{\{[\s\S]*?\}\}/g, ''),
  )
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Import lines of a page header: `importPath` and `symbols` both use ` · ` between entry points, symbols are
 * comma separated within an entry. Returns `[{ path, symbols }]`, one per entry point.
 */
export function importGroups(header) {
  const paths = (header.importPath ?? '').split(' · ').filter(Boolean);
  const groups = (header.symbols ?? '').split(' · ');
  if (paths.length !== groups.length) {
    throw new Error(
      `importPath has ${paths.length} entries, symbols ${groups.length}: ${header.importPath}`,
    );
  }
  return paths.map((path, i) => ({
    path,
    symbols: groups[i].split(/,\s*/).filter(Boolean),
  }));
}

/** `<sc-page title importPath symbols>` and the text of its `<span intro>`. */
export function parsePageHeader(html) {
  const tag = /<sc-page\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/.exec(html);
  if (!tag) throw new Error('No <sc-page> found');
  const attr = (name) => new RegExp(String.raw`(?:^|\s)${name}="([^"]*)"`).exec(tag[1])?.[1];
  const intro = /<span\s+intro\s*>([\s\S]*?)<\/span\s*>/.exec(html)?.[1];
  return {
    title: attr('title') ?? '',
    importPath: attr('importPath'),
    symbols: attr('symbols'),
    intro: intro ? plainText(intro) : '',
  };
}

/**
 * All `<sc-demo>` / `<sc-api>` tags in page order with their attributes:
 * `{ kind, title, description, example, codeOnly, code, rows }` (`code` / `rows` are the bound field expressions).
 */
export function parseBlocks(html) {
  const tagRe = /<sc-(demo|api)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  return [...html.matchAll(tagRe)].map(([, kind, attrs]) => {
    const rawAttr = (name) => {
      const m = new RegExp(String.raw`(?:^|\s)${name}=(?:"([^"]*)"|'([^']*)')`).exec(attrs);
      return m ? (m[1] ?? m[2]) : undefined;
    };
    const attr = (name) => {
      const raw = rawAttr(name);
      return raw === undefined ? undefined : decode(raw);
    };
    const section = parseSections(`<sc-${kind}${attrs}>`)[0];
    return {
      kind,
      title: section.title,
      description: rawAttr('description') && plainText(rawAttr('description')),
      example: attr('example'),
      codeOnly: /(?:^|\s)codeOnly(?:\s|$)/.test(attrs),
      code: attr(String.raw`\[code\]`),
      rows: section.rows,
    };
  });
}
