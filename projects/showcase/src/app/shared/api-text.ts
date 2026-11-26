/** A piece of a description: plain text or inline code (written with backticks). */
export interface ApiTextPart {
  text: string;
  code: boolean;
}

/** Splits `Use `value` here` into text and code parts. */
export function splitApiText(text: string): ApiTextPart[] {
  return text
    .split('`')
    .map((part, index) => ({ text: part, code: index % 2 === 1 }))
    .filter((part) => part.text);
}

/** Small label derived from the shape of a member name: `[x]`, `(x)`, `[(x)]`, `x()` or `--x`. */
export function apiBadge(name: string): string | null {
  if (name.startsWith('--')) return 'css';
  if (/(^|\s)\[\(.+\)\]$/.test(name)) return 'model';
  if (/(^|\s)\[[^\]]+\]$/.test(name)) return 'input';
  if (/(^|\s)\(.+\)$/.test(name)) return 'output';
  if (/\w\(.*\)$/.test(name)) return 'method';
  return null;
}
