import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './layout/sidebar';

@Component({
  selector: 'sc-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Sidebar],
  host: { class: 'flex min-h-dvh' },
  template: `
    <sc-sidebar />
    <main class="min-w-0 flex-1 px-10 py-8">
      <div class="mx-auto max-w-6xl">
        <router-outlet />
      </div>
    </main>
  `,
})
export class App {}
