import { Directive, TemplateRef, inject } from '@angular/core';

/** The read-only content of a cell (PrimeNG: `#output` / `pTemplate="output"`), inside `fx-cell-editor`. */
@Directive({ selector: 'ng-template[fxCellOutput]' })
export class FxCellOutput {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
