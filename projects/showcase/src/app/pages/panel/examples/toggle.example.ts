import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxPanel } from '@flxgde/ui/panel';

@Component({
  selector: 'sc-panel-toggle-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxPanel],
  template: `
    <fx-panel header="Filter" toggleable [(collapsed)]="collapsed" class="w-full">
      <p class="m-0 text-sm">Content that can be collapsed and expanded.</p>
    </fx-panel>
    <span class="text-sm text-fx-fg-muted">collapsed: {{ collapsed() }}</span>
  `,
})
export class PanelToggleExample {
  protected readonly collapsed = signal(false);
}
