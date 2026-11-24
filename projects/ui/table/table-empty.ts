import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Markup of the empty state (PrimeNG: `pTemplate="emptymessage"`), rendered inside a full-width cell; replaces `emptyMessage`. Both modes.
 */
@Directive({ selector: 'ng-template[fxTableEmpty]' })
export class FxTableEmpty {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
