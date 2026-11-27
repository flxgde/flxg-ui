import { components, modules, symbols } from '../mapping';
import type { ModuleMapping, SymbolMapping } from '../mapping';

/** What a PrimeNG import maps to: an NgModule row or a standalone class / type / service row. */
export type Target = { module: ModuleMapping } | { symbol: SymbolMapping };

/** Symbols whose TODO belongs to the service-call step (`service-calls.ts`), not to the import. */
const DEFERRED_TODOS = new Set([
  'toast-service',
  'confirm-service',
  'dialog-service',
  'dialog-config',
]);

const table = new Map<string, Target>();
for (const module of modules) table.set(`${module.from}#${module.replace}`, { module });
for (const symbol of [...components, ...symbols])
  table.set(`${symbol.from}#${symbol.replace}`, { symbol });

export function lookupTarget(from: string, name: string): Target | undefined {
  return table.get(`${from}#${name}`);
}

/** `ngmodule` references (NgModule `imports` / `exports`) use `Fx*Module`, the rest the standalone bundle. */
export type RefContext = 'ngmodule' | 'standalone' | 'other';

/** New name for a reference, `null` when the import is dropped, `undefined` when it is kept as it is. */
export function targetName(target: Target, ctx: RefContext): string | null | undefined {
  if ('module' in target) {
    const name = ctx === 'ngmodule' ? target.module.module : target.module.bundle;
    return name ?? null;
  }
  return target.symbol.replaceWith ?? undefined;
}

export function targetEntry(target: Target): string | null {
  return 'module' in target ? target.module.to : target.symbol.to;
}

/** TODO id attached to the import of a kept symbol (`SelectItem`); services are handled in Step 7. */
export function keptSymbolTodo(target: Target): string | undefined {
  if (!('symbol' in target) || target.symbol.replaceWith !== null) return undefined;
  const todo = target.symbol.todo;
  return todo && !DEFERRED_TODOS.has(todo) ? todo : undefined;
}

export function moduleTodo(target: Target): string | undefined {
  return 'module' in target ? target.module.todo : undefined;
}
