import { Directive, TemplateRef, inject } from '@angular/core';
import { FX_TABPANEL } from './tabs.tokens';

/**
 * Lazy body of a panel: `<ng-template fxTabContent>…</ng-template>` inside `fx-tabpanel` is only created once
 * the panel was active, and kept afterwards.
 */
@Directive({ selector: 'ng-template[fxTabContent]' })
export class FxTabContent {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
  /** The panel this template is declared in (queries of outer panels also see nested ones). */
  readonly owner = inject(FX_TABPANEL);
}
