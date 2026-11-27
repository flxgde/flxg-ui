import type * as Compiler from '@angular/compiler';

export type Attr =
  Compiler.TmplAstTextAttribute | Compiler.TmplAstBoundAttribute | Compiler.TmplAstBoundEvent;

/** One written attribute: name as in the source (without `[`, `(`, `[(`) and where it starts. */
export interface Written {
  node: Attr;
  kind: 'static' | 'input' | 'output';
  name: string;
  at: number;
}

const NAME = /^(\[\(|\[|\()?([^\s=[\]()]+)/;

/** The written attributes of an element; `[(x)]` yields one entry (input and event share a span). */
export function writtenAttributes(el: Compiler.TmplAstElement, text: string): Written[] {
  const result: Written[] = [];
  const seen = new Set<number>();
  const add = (node: Attr, kind: Written['kind']): void => {
    const start = node.sourceSpan.start.offset;
    if (seen.has(start)) return;
    seen.add(start);
    const match = NAME.exec(text.slice(start, node.sourceSpan.end.offset));
    if (match) result.push({ node, kind, name: match[2], at: start + (match[1]?.length ?? 0) });
  };
  el.attributes.forEach((a) => add(a, 'static'));
  el.inputs.forEach((a) => add(a, 'input'));
  el.outputs.forEach((a) => add(a, 'output'));
  return result;
}
