import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';
import { FxCheckbox } from '@flxgde/ui/checkbox';
import { FxPopover, FxPopoverTrigger } from '@flxgde/ui/popover';

@Component({
  selector: 'sc-popover-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton, FxCheckbox, FxPopover, FxPopoverTrigger],
  template: `
    <button fxButton [fxPopoverTrigger]="filter">Filter</button>
    <span class="text-sm text-fx-fg-muted"
      >active: {{ onlyActive() }}, archive: {{ withArchive() }}</span
    >
    <fx-popover #filter aria-label="Filter" position="bottom-start">
      <div class="flex w-56 flex-col gap-3">
        <fx-checkbox [(value)]="onlyActive">Only active</fx-checkbox>
        <fx-checkbox [(value)]="withArchive">Include archive</fx-checkbox>
        <button fxButton size="sm" (click)="filter.close()">Apply</button>
      </div>
    </fx-popover>
  `,
})
export class PopoverFormExample {
  protected readonly onlyActive = signal(true);
  protected readonly withArchive = signal(false);
}
