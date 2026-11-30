import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxChip } from '@flxgde/ui/chip';

@Component({
  selector: 'sc-chip-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxChip],
  template: `
    <fx-chip label="Angular" />
    <fx-chip>
      <svg class="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 1l2 4.5 5 .5-3.8 3.3 1.2 5L8 11.8 3.6 14.3l1.2-5L1 6l5-.5z" />
      </svg>
      With icon
    </fx-chip>
  `,
})
export class ChipBasicExample {}
