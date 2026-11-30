import { fxDevWarn, fxItemSizeAttribute } from '@flxgde/ui/private';
import {
  Directive,
  Injector,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  isDevMode,
  untracked,
} from '@angular/core';
import { CDK_VIRTUAL_SCROLL_VIEWPORT, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { FxTableTemplate } from './table-template';

/** Height in px of a one-line default row: 14px text, 1.5 line height, 0.625rem padding, 1px border. */
const TABLE_ROW_HEIGHT = 42;

/**
 * Scroll height and virtual scroll of `FxTable` (config mode).
 *
 * Base class of `FxTable` – not for direct use, may change in any release.
 */
@Directive()
export abstract class FxTableScroll<T> extends FxTableTemplate<T> {
  /**
   * CSS length (e.g. `'400px'`, `'60vh'`): the table body scrolls inside this height and the header stays
   * visible (sticky). Replaces PrimeNG's `scrollable` + `scrollHeight`.
   */
  readonly scrollHeight = input<string>();
  /**
   * Renders only the visible rows (10 000 rows are fine). Needs `scrollHeight` and fixed-height rows
   * (`virtualScrollItemSize`). Config mode only; row expansion is ignored. The table switches to a fixed
   * column layout, set `width` on columns that need more room. Paging and lazy mode work per page.
   */
  readonly virtualScroll = input(false, { transform: booleanAttribute });
  /** Row height in px used by `virtualScroll`; default 42 = a one-line default row. */
  readonly virtualScrollItemSize = input(TABLE_ROW_HEIGHT, {
    transform: fxItemSizeAttribute(TABLE_ROW_HEIGHT),
  });

  /** True while the config table is rendered inside a virtual scroll viewport. */
  protected readonly virtual = computed(
    () => this.virtualScroll() && !!this.scrollHeight() && !this.templateMode(),
  );
  private readonly injector = inject(Injector);
  private readonly viewportInjectors = new WeakMap<CdkVirtualScrollViewport, Injector>();

  constructor() {
    super();
    if (isDevMode()) {
      effect(() => {
        if (!this.virtualScroll()) return;
        const problem = !this.scrollHeight()
          ? '`virtualScroll` needs `scrollHeight`.'
          : this.templateMode()
            ? '`virtualScroll` is not supported in template mode (`fxTableRow`).'
            : this.expansionTemplate()
              ? '`virtualScroll` ignores row expansion.'
              : '';
        if (problem) untracked(() => fxDevWarn('table', problem));
      });
    }
  }

  /**
   * The CDK table finds its viewport through an injection token of its host. The table sits in an
   * `ng-template`, so the viewport is handed over explicitly (`ngTemplateOutletInjector`).
   */
  protected viewportInjector(viewport: CdkVirtualScrollViewport): Injector {
    let injector = this.viewportInjectors.get(viewport);
    if (!injector) {
      injector = Injector.create({
        providers: [{ provide: CDK_VIRTUAL_SCROLL_VIEWPORT, useValue: viewport }],
        parent: this.injector,
      });
      this.viewportInjectors.set(viewport, injector);
    }
    return injector;
  }
}
