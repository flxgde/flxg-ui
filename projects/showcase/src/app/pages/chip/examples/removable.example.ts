import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxChip } from '@flxg/ui/chip';

@Component({
  selector: 'sc-chip-removable-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxChip],
  template: `
    @for (tag of tags(); track tag) {
      <fx-chip [label]="tag" removable animate.leave="opacity-0 scale-90" (removed)="remove(tag)" />
    } @empty {
      <button class="text-sm text-fx-primary underline" (click)="reset()">Reset</button>
    }
  `,
})
export class ChipRemovableExample {
  private readonly initial = ['Angular', 'Signals', 'CDK', 'Tailwind'];
  protected readonly tags = signal(this.initial);

  protected remove(tag: string): void {
    this.tags.update((tags) => tags.filter((t) => t !== tag));
  }

  protected reset(): void {
    this.tags.set(this.initial);
  }
}
