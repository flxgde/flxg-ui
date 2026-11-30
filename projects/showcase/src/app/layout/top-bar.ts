import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { GigamenuService } from '@flxgde/gigamenu';
import { filter } from 'rxjs';
import { SearchButton } from '../search/search-button';
import { MobileDrawer } from './mobile-drawer';
import { ThemeMenu } from './theme-menu';
import { ThemeMenuState } from './theme-menu-state';
import { VersionPicker } from './version-picker';

/**
 * Sticky top bar on all widths: navigation button (phones), logo, search and the Theme menu. The drawer and the
 * menu are loaded lazily on first use to keep them out of the initial bundle (so this class must only list
 * `ThemeMenu` in `imports`, never reference it in code).
 */
@Component({
  selector: 'sc-top-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, SearchButton, MobileDrawer, ThemeMenu, VersionPicker],
  host: {
    class:
      'sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-fx-border bg-fx-bg-muted px-4 md:px-5',
  },
  templateUrl: './top-bar.html',
})
export class TopBar {
  protected readonly themeMenu = inject(ThemeMenuState);
  protected readonly open = signal(false);
  /** Becomes true on the first open and loads the drawer chunk. */
  protected readonly drawerRequested = signal(false);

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
    this.drawerRequested.set(true);
    this.open.set(true);
  }
}
