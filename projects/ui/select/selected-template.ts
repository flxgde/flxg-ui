import { Directive, TemplateRef, inject } from '@angular/core';

/** Context of `ng-template[fxSelected]`. */
export interface FxSelectedContext {
  // `any` so `let-city` in templates is not `unknown`.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  $implicit: any;
}

/**
 * Custom content of the select's trigger for the selected option. Context: `$implicit` = option.
 *
 * ```html
 * <ng-template fxSelected let-city>{{ city.name }} ({{ city.country }})</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[fxSelected]' })
export class FxSelectedTemplate {
  readonly template = inject<TemplateRef<FxSelectedContext>>(TemplateRef);

  static ngTemplateContextGuard(_dir: FxSelectedTemplate, ctx: unknown): ctx is FxSelectedContext {
    return !!ctx;
  }
}
