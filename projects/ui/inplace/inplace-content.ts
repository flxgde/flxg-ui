import { Directive, TemplateRef, inject } from '@angular/core';

/** Content part of an `fx-inplace`: `<ng-template fxInplaceContent>…</ng-template>` (shown while active). */
@Directive({ selector: 'ng-template[fxInplaceContent]' })
export class FxInplaceContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
