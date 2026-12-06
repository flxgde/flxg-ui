/** Where a template lives: decides how TODO comments are escaped and placed. */
export interface TemplateSite {
  /** `file`: external `.html`; `` ` `` / `'` / `"`: the quote of an inline `template:` string. */
  quote: 'file' | '`' | "'" | '"';
}

const PREFIX = 'TODO(flxg-migration): ';

/**
 * Makes the TODO text safe for the host: HTML comment safe, and valid inside a TS string without any
 * escape sequence (a backslash would make the template `migratable: false` on the next run). The
 * site quote is swapped for another quote character, `${` becomes `$ {`.
 */
export function escapeTodo(text: string, site: TemplateSite): string {
  const safe = text.replace(/-(?=-)/g, '- ');
  if (site.quote === 'file') return safe;
  const swapped = safe
    .replace(/\\/g, '/')
    .split(site.quote)
    .join(site.quote === "'" ? '"' : "'");
  return site.quote === '`' ? swapped.replace(/\$\{/g, '$ {') : swapped;
}

/** TODO bodies of the comments that directly precede `pos` (idempotency). */
function existing(text: string, pos: number): Set<string> {
  const found = new Set<string>();
  let end = pos;
  for (;;) {
    const head = text.slice(0, end).trimEnd();
    const start = head.lastIndexOf('<!--');
    if (!head.endsWith('-->') || start < 0) return found;
    found.add(head.slice(start + 4, -3).trim());
    end = start;
  }
}

/**
 * Edit that inserts the missing TODO comments before the element at `pos`; `null` when all are
 * present. On an own line the comments go on separate lines above, otherwise (or in a one-line
 * inline template) directly before the element.
 */
export function todoInsert(
  text: string,
  pos: number,
  texts: string[],
  site: TemplateSite,
  eol: string,
): { pos: number; text: string; count: number } | null {
  const present = existing(text, pos);
  const comments = [...new Set(texts)]
    .map((t) => PREFIX + escapeTodo(t, site))
    .filter((body) => !present.has(body))
    .map((body) => `<!-- ${body} -->`);
  if (comments.length === 0) return null;
  const lineStart = text.lastIndexOf('\n', pos - 1) + 1;
  const indent = text.slice(lineStart, pos);
  const ownLine =
    /^[ \t]*$/.test(indent) && (site.quote === 'file' || (site.quote === '`' && lineStart > 0));
  if (!ownLine) return { pos, text: comments.join(''), count: comments.length };
  return { pos, text: comments.map((c) => c + eol + indent).join(''), count: comments.length };
}
