import { Directive, TemplateRef, inject } from '@angular/core';

/** The editor shown while the cell is being edited (PrimeNG: `#input` / `pTemplate="input"`), inside `fx-cell-editor`. */
@Directive({ selector: 'ng-template[fxCellInput]' })
export class FxCellInput {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
