import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FX_PANEL } from '@flxgde/ui/panel';

@Component({
  selector: 'sc-panel-custom-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FX_PANEL, FxButton, DatePipe],
  template: `
    <fx-panel class="w-full">
      <span fxPanelHeader>Users <span class="font-normal text-fx-fg-muted">(12)</span></span>
      <div fxPanelActions>
        <button
          fxButton
          size="sm"
          variant="text"
          iconOnly
          aria-label="Refresh"
          (click)="refreshedAt.set(now())"
        >
          ↻
        </button>
      </div>
      <p class="m-0 text-sm">Static panel without toggle.</p>
      <p class="m-0 mt-2 min-h-4 text-xs text-fx-fg-muted" aria-live="polite">
        @if (refreshedAt(); as at) {
          Refreshed at {{ at | date: 'HH:mm:ss' }}
        }
      </p>
    </fx-panel>
  `,
})
export class PanelCustomExample {
  protected readonly refreshedAt = signal<Date | null>(null);

  protected now(): Date {
    return new Date();
  }
}
