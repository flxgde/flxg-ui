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
 * Returns `{ NAME: [{ name, description }] }`.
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
    const tokenRe = new RegExp(
      String.raw`\.\.\.(\w+)|\bname:\s*${str(2)}|\bdescription:\s*${str(4)}`,
      'g',
    );
    for (const m of bodies[constName].matchAll(tokenRe)) {
      if (m[1]) {
        const spread = m[1] in bodies ? resolve(m[1]) : known[m[1]];
        if (!spread) throw new Error(`${constName}: unknown spread ...${m[1]}`);
        rows.push(...spread);
      } else if (m[2]) {
        rows.push({ name: unescape(m[3]), description: '' });
      } else {
        rows[rows.length - 1].description = unescape(m[5]);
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
