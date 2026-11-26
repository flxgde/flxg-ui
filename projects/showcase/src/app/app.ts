import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GigamenuComponent } from '@flxgde/gigamenu';
import { RouterOutlet } from '@angular/router';
import { MobileNav } from './layout/mobile-nav';
import { Sidebar } from './layout/sidebar';
import { ScThemeOverrides } from './pages/theme-designer/theme-overrides';
import { SearchRegistry } from './search/search-registry';

@Component({
  selector: 'sc-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Sidebar, MobileNav, GigamenuComponent],
  host: { class: 'flex min-h-dvh flex-col md:flex-row' },
  template: `
    <sc-mobile-nav />
    <sc-sidebar />
    <main class="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-8">
      <div class="mx-auto max-w-6xl 2xl:max-w-[96rem]">
        <router-outlet />
      </div>
    </main>
    <gm-gigamenu />
  `,
})
export class App {
  constructor() {
    void inject(SearchRegistry).load();
    inject(ScThemeOverrides); // applies the stored theme designer overrides
  }
}
