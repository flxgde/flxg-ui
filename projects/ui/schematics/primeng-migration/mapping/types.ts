/**
 * Shape of the mapping tables, modeled after `@angular/cdk/schematics/ng-update/data`
 * (`replace` / `replaceWith` / `limitedTo`). Pure data, no logic.
 *
 * `replaceWith: null` means "no automatic replacement": the code stays as it is and the `todo`
 * (an id from `todos.ts`) is reported. A row may carry both: rewrite and add a TODO for the rest.
 */

/** Restricts a rename to template elements and/or attributes (PrimeNG names). */
export interface LimitedTo {
  elements?: string[];
  attributes?: string[];
}

/** A PrimeNG NgModule (`TableModule`) → bundle array or standalone class + module of one entry point. */
export interface ModuleMapping {
  replace: string;
  /** PrimeNG import path, e.g. `primeng/table`. */
  from: string;
  /** Target entry point, e.g. `@flxgde/ui/table`. */
  to: string;
  /** `FX_TABLE` or the single standalone class for `imports: [...]`; `null` drops the import. */
  bundle: string | null;
  /** `FxTableModule` for NgModule `imports` / `exports`; the standalone class for single declarables. */
  module: string | null;
  todo?: string;
}

/** A TypeScript symbol that is not a module (standalone component, type, service). */
export interface SymbolMapping {
  replace: string;
  from: string;
  /** `null` when `replaceWith` is `null`. */
  to: string | null;
  replaceWith: string | null;
  todo?: string;
}

/** A template element (`p-tag` → `fx-tag`). */
export interface ElementMapping {
  replace: string;
  replaceWith: string | null;
  todo?: string;
  /** The `todo` is only reported when the element has a direct `<ng-template pTemplate="x">` / `#x` child. */
  todoWhenTemplate?: string;
}

/** A template attribute directive (`pInputText` → `fxInput`). */
export interface AttributeMapping {
  replace: string;
  replaceWith: string | null;
  todo?: string;
  /**
   * The directive takes the column `field` as value (PrimeNG has none): bound to `<item>.field` when the element
   * sits in a loop over the `columns` of the header template, else renamed and reported with the `column-field` TODO.
   */
  columnField?: boolean;
}

/** An input or output rename; matches `x`, `[x]`, `(x)` and `[(x)]` on the limited elements. */
export interface PropertyMapping {
  replace: string;
  replaceWith: string | null;
  limitedTo: LimitedTo;
  todo?: string;
  /** Output rows only: a TODO id reported when the handler expression uses `$event` (its shape changed). */
  todoWithEvent?: string;
}

/** A static attribute value rename (`size="small"` → `size="sm"`). */
export interface ValueMapping {
  attribute: string;
  replace: string;
  /** `null` plus `todo`: the value has no equivalent, only the TODO is reported. */
  replaceWith: string | null;
  limitedTo: LimitedTo;
  todo?: string;
}

/**
 * A named template of a PrimeNG host, written `pTemplate="name"` or `#name` (both forms match).
 * `directive`: stays an `<ng-template>` and gets the directive attribute (`fxTableRow`).
 * `container`: the `<ng-template>` becomes a `<div>` with the attribute (`fxCardFooter`).
 */
export interface TemplateMapping {
  hosts: string[];
  replace: string;
  replaceWith: string;
  kind: 'directive' | 'container';
}

/** A known pattern the schematic cannot convert; `text` is written after `TODO(flxg-migration): `. */
export interface TodoPattern {
  id: string;
  element?: string;
  attribute?: string;
  text: string;
}

/** Template names of the inputs and outputs of one @flxgde/ui element (generated, see `fx-api.generated.ts`). */
export interface ElementApi {
  inputs: readonly string[];
  outputs: readonly string[];
}
