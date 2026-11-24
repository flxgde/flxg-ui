import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * Content above the table (PrimeNG: `pTemplate="caption"`), e.g. a title and a search input calling `filterGlobal`. Both modes.
 */
@Directive({ selector: 'ng-template[fxTableCaption]' })
export class FxTableCaption {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}
