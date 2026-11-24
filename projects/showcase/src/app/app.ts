import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GigamenuComponent, GigamenuService } from '@flxgde/gigamenu';
import { Router, RouterOutlet } from '@angular/router';
import { Sidebar } from './layout/sidebar';
import { NAV } from './navigation';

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
    const gigamenu = inject(GigamenuService);
    const router = inject(Router);
    gigamenu.setRouter(router);
    for (const item of NAV) {
      gigamenu.registerPage({
        id: `page:${item.path}`,
        label: item.label,
        path: `/${item.path}`,
        description: item.group,
      });
    }
  }
}
