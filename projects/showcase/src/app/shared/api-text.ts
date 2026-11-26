import { ApiRow } from './api-row';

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

/**
 * Small label derived from the shape of a row: type `Slot` (content projection), a `--x` CSS variable,
 * `[(x)]` model, `[x]` input, a leading `(x)` output, `x()` or a function type (`=>`) method.
 */
export function apiBadge({ name, type }: ApiRow): string | null {
  if (type === 'Slot') return 'slot';
  if (name.startsWith('--')) return 'css';
  if (/(^|\s)\[\(\w+\)\]$/.test(name)) return 'model';
  if (/(^|\s)\[\w+\]$/.test(name)) return 'input';
  if (/^\(\w+\)( \/ \(\w+\))*$/.test(name)) return 'output';
  // A function type is a method unless it is a predicate (`=> boolean`), which is an input like `compareWith`.
  if (/\w\(.*\)$/.test(name) || /^\(.*\) => (?!boolean)/.test(type)) return 'method';
  return null;
}
