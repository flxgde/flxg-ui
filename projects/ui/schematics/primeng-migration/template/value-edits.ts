import type * as Compiler from '@angular/compiler';
import { applies, findValue, todoText, type ElementInfo } from './match';

export interface ValueResult {
  notes: string[];
  rename?: { at: number; from: string; to: string };
}

const LITERAL = /^(\s*)(['"])([^'"\\]*)\2\s*$/;

/**
 * Value mapping of one attribute: static (`size="small"`) or a bound single string literal
 * (`[size]="'small'"`). Other expressions are left alone.
 */
export function valueFor(
  text: string,
  attr: Compiler.TmplAstTextAttribute | Compiler.TmplAstBoundAttribute,
  isStatic: boolean,
  name: string,
  info: ElementInfo,
): ValueResult {
  const span = attr.valueSpan;
  if (!span) return { notes: [] };
  const raw = text.slice(span.start.offset, span.end.offset);
  let value: string;
  let at = span.start.offset;
  if (isStatic) {
    value = (attr as Compiler.TmplAstTextAttribute).value;
  } else {
    const match = LITERAL.exec(raw);
    if (!match) return { notes: [] };
    value = match[3];
    at += match[1].length + 1;
  }
  const row = findValue(name, value, info);
  if (!row) return { notes: [] };
  const notes = row.todo ? [todoText(row.todo)] : [];
  if (row.replaceWith && applies(row.limitedTo, info)) {
    if (isStatic && raw !== value) {
      notes.push(
        `\`${name}\` contains HTML entities and was not renamed to \`${row.replaceWith}\`; change it by hand.`,
      );
    } else {
      return { notes, rename: { at, from: value, to: row.replaceWith } };
    }
  }
  return { notes };
}
