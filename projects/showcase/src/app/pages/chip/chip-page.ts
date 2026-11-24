import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxChip } from '@flxg/ui/chip';
import { SC_DOC } from '../../shared';
import { CHIP_API, CHIP_CODE } from './chip-page.examples';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SC_DOC, FxChip],
  templateUrl: './chip-page.html',
})
export default class ChipPage {
  private readonly initial = ['Angular', 'Signals', 'CDK', 'Tailwind'];
  protected readonly tags = signal(this.initial);

  protected readonly code = CHIP_CODE;
  protected readonly api = CHIP_API;

  protected remove(tag: string): void {
    this.tags.update((tags) => tags.filter((t) => t !== tag));
  }

  protected reset(): void {
    this.tags.set(this.initial);
  }
}
