import { Directive, TemplateRef, inject } from '@angular/core';

/** Display part of an `fx-inplace`: `<ng-template fxInplaceDisplay>…</ng-template>` (rendered inside a button). */
@Directive({ selector: 'ng-template[fxInplaceDisplay]' })
export class FxInplaceDisplay {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
