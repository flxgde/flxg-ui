import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Lazy body of `fx-inline-dialog`: `<ng-template fxDialogContent>…</ng-template>` is only created while
 * the dialog is open and destroyed when it closes.
 */
@Directive({ selector: 'ng-template[fxDialogContent]' })
export class FxDialogContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
