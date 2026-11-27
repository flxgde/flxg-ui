/** What a rewrite changed; the report counts them per kind. */
export const REWRITE_KINDS = [
  'imports',
  'decorators',
  'symbols',
  'elements',
  'attributes',
  'inputs',
  'outputs',
  'values',
  'templates',
  'contexts',
  'providers',
  'stylesheet',
] as const;

export type RewriteKind = (typeof REWRITE_KINDS)[number];

export type Rewrites = Partial<Record<RewriteKind, number>>;

/** Adds `count` rewrites of `kind` to `target`. */
export function bump(target: Rewrites, kind: RewriteKind, count = 1): void {
  if (count) target[kind] = (target[kind] ?? 0) + count;
}

/** Adds all counts of `source` to `target`. */
export function mergeRewrites(target: Rewrites, source: Rewrites): void {
  for (const kind of REWRITE_KINDS) bump(target, kind, source[kind] ?? 0);
}

export function totalRewrites(rewrites: Rewrites): number {
  return REWRITE_KINDS.reduce((sum, kind) => sum + (rewrites[kind] ?? 0), 0);
}
