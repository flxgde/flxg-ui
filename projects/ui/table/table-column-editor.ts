import { fxDevWarn } from '@flxg/ui';
import { Directive, TemplateRef, inject, input } from '@angular/core';
import { FxTableColumn } from './column';

/** Context of `ng-template[fxColumnEditor]`. */
export interface FxColumnEditorContext {
  // `any` so `let-user` in templates is not `unknown`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
  /** The value of the column's field when the editor opened. */
  value: unknown;
  column: FxTableColumn;
}

/**
 * Editor of one column in config mode (column with `editable: true`), shown instead of the cell content while the
 * cell is edited. Click, Enter or F2 open it, Enter / Tab commit, Escape cancels, like `fxEditableCell`. The editor
 * binds to the row (`[(ngModel)]="user.name"`); Escape restores the column's `field` value.
 *
 * ```html
 * <fx-table [value]="users" [columns]="columns" (editComplete)="save($event.row)">
 *   <ng-template fxColumnEditor="name" let-user><input fxInput [(ngModel)]="user.name" /></ng-template>
 * </fx-table>
 * ```
 */
@Directive({ selector: 'ng-template[fxColumnEditor]' })
export class FxColumnEditor {
  /** The `field` of the column this template edits. */
  readonly field = input.required<string>({ alias: 'fxColumnEditor' });
  readonly template = inject<TemplateRef<FxColumnEditorContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxColumnEditor, ctx: unknown): ctx is FxColumnEditorContext {
    return !!ctx;
  }
}

const warned = new Set<string>();

/** Dev mode only: warns about `editable` columns that cannot be edited (once per field). */
export function warnEditableColumns(
  columns: readonly FxTableColumn[],
  editors: readonly FxColumnEditor[],
): void {
  if (typeof ngDevMode === 'undefined' || !ngDevMode) return;
  for (const column of columns) {
    if (!column.editable) continue;
    const problem = column.type
      ? `"${column.field}" is a ${column.type} column; those are never editable`
      : editors.some((editor) => editor.field() === column.field)
        ? ''
        : `"${column.field}" has no ng-template[fxColumnEditor="${column.field}"] and stays read-only`;
    if (problem && !warned.has(problem)) {
      warned.add(problem);
      fxDevWarn('table', `editable column ${problem}.`);
    }
  }
}
