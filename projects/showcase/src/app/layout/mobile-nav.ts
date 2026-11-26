import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { GigamenuService } from '@flxgde/gigamenu';
import { filter } from 'rxjs';
import { SearchButton } from '../search/search-button';
import { MobileDrawer } from './mobile-drawer';

/** Sticky top bar with a menu button that opens the navigation as a drawer; phones only (`< md`). */
@Component({
  selector: 'sc-mobile-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SearchButton, MobileDrawer],
  host: {
    class:
      'sticky top-0 z-10 flex items-center gap-3 border-b border-fx-border bg-fx-bg-muted px-4 py-2 md:hidden',
  },
  templateUrl: './mobile-nav.html',
})
export class MobileNav {
  protected readonly open = signal(false);
  /** Becomes true on the first open and loads the drawer chunk. */
  protected readonly requested = signal(false);

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
    // The search palette (Ctrl+K) must not open behind the drawer.
    toObservable(inject(GigamenuService).isOpen)
      .pipe(
        filter((isOpen) => isOpen),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
  }

  protected show(): void {
    this.requested.set(true);
    this.open.set(true);
  }
}
