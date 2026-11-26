import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { injectFxConfig } from '@flxg/ui';
import { FxBreadcrumbItem } from './breadcrumb.types';

/**
 * Navigation trail. The last item is the current page (`aria-current="page"`, not a link).
 * Items with `command` render a button, items with `routerLink` / `url` a link.
 *
 * ```html
 * <fx-breadcrumb [home]="{ icon: 'pi pi-home', routerLink: '/', ariaLabel: 'Home' }"
 *                [model]="[{ label: 'Orders', routerLink: '/orders' }, { label: 'Order 42' }]" />
 * ```
 *
 * CSS variables: `--fx-breadcrumb-separator-color`.
 */
@Component({
  selector: 'fx-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgTemplateOutlet],
  host: { class: 'block' },
  templateUrl: './breadcrumb.html',
})
export class FxBreadcrumb {
  protected readonly config = injectFxConfig();
  /**
   * `RouterLink` needs `ActivatedRoute`, which only exists with `provideRouter`. (`Router` itself is
   * `providedIn: 'root'`, so it cannot tell.) Without it links fall back to a plain `href`.
   */
  protected readonly route = inject(ActivatedRoute, { optional: true });

  readonly model = input<FxBreadcrumbItem[]>([]);
  /** First item, rendered before `model` (usually an icon). */
  readonly home = input<FxBreadcrumbItem>();

  protected readonly items = computed(() => {
    const home = this.home();
    return home ? [home, ...this.model()] : this.model();
  });

  protected href(item: FxBreadcrumbItem): string | null {
    const link = item.routerLink;
    if (link === undefined) return item.url ?? null;
    return Array.isArray(link) ? link.join('/') : link;
  }
}
