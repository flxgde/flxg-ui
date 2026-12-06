const LEADING = /@(?:charset|use|forward)\b/y;

/**
 * Offset right after the last `@charset` / `@use` / `@forward` statement (and its line break) of the
 * leading block, skipping whitespace and comments; 0 when there is none. Sass requires these rules
 * before any other statement, so the import must not land in front of them.
 */
export function afterLeadingRules(source: string): number {
  let i = 0;
  let end = 0;
  for (;;) {
    const rest = source.slice(i);
    const skip = /^(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/.exec(rest);
    if (skip) {
      i += skip[0].length;
      continue;
    }
    LEADING.lastIndex = i;
    if (!LEADING.test(source)) return end;
    let depth = 0;
    let j = i;
    while (j < source.length && !(source[j] === ';' && depth === 0)) {
      if (source[j] === '(') depth++;
      else if (source[j] === ')') depth--;
      j++;
    }
    if (j >= source.length) return end;
    i = j + 1;
    end = i + (/^[ \t]*\r?\n/.exec(source.slice(i))?.[0].length ?? 0);
  }
}
