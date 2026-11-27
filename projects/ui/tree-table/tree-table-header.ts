import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Custom header of `fx-tree-table`, rendered inside `thead` (write the `<tr>`; PrimeNG: `pTemplate="header"`).
 *
 * ```html
 * <ng-template fxTreeTableHeader><tr><th scope="col">Name</th><th scope="col">Size</th></tr></ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxTreeTableHeader]' })
export class FxTreeTableHeader {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
