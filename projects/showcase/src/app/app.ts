import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GigamenuComponent } from '@flxgde/gigamenu';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './layout/sidebar';
import { ScThemeOverrides } from './pages/theme-designer/theme-overrides';
import { SearchRegistry } from './search/search-registry';

@Component({
  selector: 'sc-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Sidebar, GigamenuComponent],
  host: { class: 'flex min-h-dvh' },
  template: `
    <sc-sidebar />
    <main class="min-w-0 flex-1 px-10 py-8">
      <div class="mx-auto max-w-6xl">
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
