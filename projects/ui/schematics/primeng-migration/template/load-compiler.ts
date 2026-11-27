import type * as Compiler from '@angular/compiler';

export type AngularCompiler = typeof Compiler;

// `@angular/compiler` is ESM only, the schematics are CommonJS: a plain `import()` would be
// compiled to `require()`. Hiding it in a `Function` keeps the real dynamic import (the same
// trick as Angular's own `loadEsmModule`).
const dynamicImport = new Function('specifier', 'return import(specifier);') as (
  specifier: string,
) => Promise<AngularCompiler>;

let cached: Promise<AngularCompiler> | undefined;

/** Loads `@angular/compiler` of the workspace once. */
export function loadCompiler(): Promise<AngularCompiler> {
  cached ??= dynamicImport('@angular/compiler');
  return cached;
}
