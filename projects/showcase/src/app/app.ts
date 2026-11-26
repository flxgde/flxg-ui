import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GigamenuComponent } from '@flxgde/gigamenu';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './layout/sidebar';
import { TopBar } from './layout/top-bar';
import { ScThemeOverrides } from './pages/theme-designer/theme-overrides';
import { SearchRegistry } from './search/search-registry';
import { ThemeService } from './theme.service';

@Component({
  selector: 'sc-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Sidebar, TopBar, GigamenuComponent],
  host: { class: 'flex min-h-dvh flex-col' },
  template: `
    <sc-top-bar />
    <div class="flex flex-1 flex-col md:flex-row">
      <sc-sidebar />
      <main class="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-8">
        <!-- content width grows in steps: laptop 72rem, 2xl 96rem, >= 1920 px 120rem, >= 2560 px 160rem -->
        <div
          class="mx-auto max-w-6xl 2xl:max-w-[96rem] min-[120rem]:max-w-[120rem] min-[160rem]:max-w-[160rem]"
        >
          <router-outlet />
        </div>
      </main>
    </div>
    <gm-gigamenu />
  `,
})
export class App {
  constructor() {
    void inject(SearchRegistry).load();
    inject(ScThemeOverrides); // applies the stored theme designer overrides
    // Applies the stored preset, dark mode, accent and radius; the Theme menu that also injects it loads lazily.
    inject(ThemeService);
  }
}
