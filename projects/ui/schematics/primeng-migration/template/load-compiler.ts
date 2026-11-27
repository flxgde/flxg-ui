import type * as Compiler from '@angular/compiler';
import { SchematicsException } from '@angular-devkit/schematics';

export type AngularCompiler = typeof Compiler;

// `@angular/compiler` is ESM only, the schematics are CommonJS: a plain `import()` would be
// compiled to `require()`. Hiding it in a `Function` keeps the real dynamic import (the same
// trick as Angular's own `loadEsmModule`). A bare specifier in such an import is resolved from
// the current working directory, i.e. the workspace the Angular CLI runs in.
const dynamicImport = new Function('specifier', 'return import(specifier);') as (
  specifier: string,
) => Promise<AngularCompiler>;

let cached: Promise<AngularCompiler> | undefined;

/** Loads `@angular/compiler` of the workspace once. */
export function loadCompiler(): Promise<AngularCompiler> {
  cached ??= dynamicImport('@angular/compiler').catch((error: unknown) => {
    cached = undefined;
    if ((error as { code?: string }).code === 'ERR_MODULE_NOT_FOUND') {
      throw new SchematicsException(
        '@angular/compiler not found - run the migration inside an Angular workspace (npm install first).',
      );
    }
    throw error;
  });
  return cached;
}
