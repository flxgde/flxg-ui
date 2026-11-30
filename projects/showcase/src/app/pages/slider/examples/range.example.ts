import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSlider, FxSliderValue } from '@flxgde/ui/slider';

@Component({
  selector: 'sc-slider-range-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSlider],
  template: `
    <div class="w-full max-w-sm">
      <fx-slider range [(value)]="price" [max]="500" [step]="10" aria-label="Price" />
    </div>
    <span class="text-sm text-fx-fg-muted">value: {{ price() }}</span>
  `,
})
export class SliderRangeExample {
  protected readonly price = signal<FxSliderValue>([100, 300]);
}
