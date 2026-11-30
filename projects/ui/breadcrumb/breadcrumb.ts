import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectFxConfig } from '@flxgde/ui';
import { FxBreadcrumbItem } from './breadcrumb.types';

/**
 * Navigation trail. The last item is the current page (`aria-current="page"`, not a link).
 * Items with `command` render a button, items with `routerLink` a router link and items with `url`
 * a plain link. **Requires the router** (`provideRouter`) in the app.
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

  /** Items in order; the last one is the current page. */
  readonly model = input<FxBreadcrumbItem[]>([]);
  /** First item, rendered before `model` (usually an icon). */
  readonly home = input<FxBreadcrumbItem>();

  protected readonly items = computed(() => {
    const home = this.home();
    return home ? [home, ...this.model()] : this.model();
  });
}
