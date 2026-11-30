import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FX_CHIP_LEAVE, FxChip } from '@flxgde/ui/chip';

@Component({
  selector: 'sc-chip-removable-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxChip],
  template: `
    @for (tag of tags(); track tag) {
      <fx-chip [label]="tag" removable [animate.leave]="chipLeave" (removed)="remove(tag)" />
    } @empty {
      <button class="text-sm text-fx-primary-text underline" (click)="reset()">Reset</button>
    }
  `,
})
export class ChipRemovableExample {
  protected readonly chipLeave = FX_CHIP_LEAVE;
  private readonly initial = ['Angular', 'Signals', 'CDK', 'Tailwind'];
  protected readonly tags = signal(this.initial);

  protected remove(tag: string): void {
    this.tags.update((tags) => tags.filter((t) => t !== tag));
  }

  protected reset(): void {
    this.tags.set(this.initial);
  }
}
