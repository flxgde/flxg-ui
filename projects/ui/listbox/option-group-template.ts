import { Directive, TemplateRef, inject } from '@angular/core';
import { FxOptionGroupContext } from './listbox.types';

/**
 * Custom content of a group header. Context: `$implicit` = the group.
 *
 * ```html
 * <ng-template fxOptionGroup let-group>{{ group.label }}</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxOptionGroup]' })
export class FxOptionGroupTemplate {
  readonly template = inject<TemplateRef<FxOptionGroupContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _dir: FxOptionGroupTemplate,
    ctx: unknown,
  ): ctx is FxOptionGroupContext {
    return !!ctx;
  }
}
