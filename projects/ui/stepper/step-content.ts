import { Directive, TemplateRef, inject } from '@angular/core';
import { FX_STEP_PANEL, FxStepContentContext } from './stepper.tokens';

/**
 * Body of a panel: `<ng-template fxStepContent let-activateCallback="activateCallback">…</ng-template>` inside
 * `fx-step-panel`. It is created once the panel was active and kept afterwards. Context: `activateCallback`,
 * `value`, `active`.
 */
@Directive({ selector: 'ng-template[fxStepContent]' })
export class FxStepContent {
  readonly template = inject<TemplateRef<FxStepContentContext>>(TemplateRef);
  /** The panel this template is declared in (queries of outer panels also see nested ones). */
  readonly owner = inject(FX_STEP_PANEL);

  static ngTemplateContextGuard(_dir: FxStepContent, ctx: unknown): ctx is FxStepContentContext {
    return !!ctx;
  }
}
