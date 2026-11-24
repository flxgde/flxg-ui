import { Directive, TemplateRef, inject } from '@angular/core';
import { FxOptionContext } from './listbox.types';

/**
 * Custom content of an option. Context: `$implicit` = the option, `selected`.
 *
 * ```html
 * <ng-template fxOption let-city let-selected="selected">{{ city.name }}</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxOption]' })
export class FxOptionTemplate {
  readonly template = inject<TemplateRef<FxOptionContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxOptionTemplate, ctx: unknown): ctx is FxOptionContext {
    return !!ctx;
  }
}
