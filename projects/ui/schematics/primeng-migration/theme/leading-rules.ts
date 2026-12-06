/** Comments and whitespace, then `@charset` / `@use` / `@forward` up to its `;` (strings may contain `;` and `(`). */
const HEAD =
  /^(?:(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*@(?:charset|use|forward)\b(?:"[^"\n]*"|'[^'\n]*'|[^;'"])*;)*/;

/**
 * Offset right after the last `@charset` / `@use` / `@forward` statement of the leading block (with a trailing `//`
 * comment and its line break); 0 when there is none. Sass requires these rules before any other statement, so the
 * import must not land in front of them.
 */
export function afterLeadingRules(source: string): number {
  const end = HEAD.exec(source)![0].length;
  return end && end + /^[ \t]*(?:\/\/[^\n]*)?\r?\n?/.exec(source.slice(end))![0].length;
}
