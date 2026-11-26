import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { FxDrawer } from '@flxg/ui/drawer';
import { filter } from 'rxjs';
import { SearchButton } from '../search/search-button';
import { SidebarContent } from './sidebar-content';

/** Sticky top bar with a menu button that opens the navigation as a drawer; phones only (`< md`). */
@Component({
  selector: 'sc-mobile-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FxDrawer, SearchButton, SidebarContent],
  host: {
    class:
      'sticky top-0 z-10 flex items-center gap-3 border-b border-fx-border bg-fx-bg-muted px-4 py-2 md:hidden',
  },
  template: `
    <button
      type="button"
      class="-ms-1.5 cursor-pointer rounded-fx border-0 bg-transparent p-2 text-fx-fg fx-focus-ring hover:bg-fx-bg-emphasis"
      aria-label="Open navigation"
      (click)="open.set(true)"
    >
      <svg class="block size-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M3 5h14M3 10h14M3 15h14"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </button>
    <a routerLink="/" class="flex-1 text-lg font-bold text-fx-fg no-underline">
      <span class="text-fx-primary">@flxg</span>/ui
    </a>
    <sc-search-button compact />
    <fx-drawer [(visible)]="open" aria-label="Navigation" position="left" size="18rem">
      <sc-sidebar-content />
    </fx-drawer>
  `,
})
export class MobileNav {
  protected readonly open = signal(false);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
  }
}
