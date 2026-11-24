import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * A `<colgroup>` for the column widths (PrimeNG: `pTemplate="colgroup"`); render your own `<colgroup>` element. Template mode only (config mode has `width` per column).
 */
@Directive({ selector: 'ng-template[fxTableColgroup]' })
export class FxTableColgroup {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
