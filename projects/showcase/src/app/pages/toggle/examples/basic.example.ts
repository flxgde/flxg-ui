import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxToggle } from '@flxgde/ui/toggle';

@Component({
  selector: 'sc-toggle-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxToggle],
  template: `
    <fx-toggle [(value)]="notifications">Notifications</fx-toggle>
    <span class="text-sm text-fx-fg-muted">value: {{ notifications() }}</span>
  `,
})
export class ToggleBasicExample {
  protected readonly notifications = signal(true);
}
