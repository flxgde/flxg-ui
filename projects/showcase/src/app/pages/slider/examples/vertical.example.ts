import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSlider, FxSliderValue } from '@flxgde/ui/slider';

@Component({
  selector: 'sc-slider-vertical-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSlider],
  template: `
    <fx-slider orientation="vertical" [(value)]="level" aria-label="Level" />
    <fx-slider
      orientation="vertical"
      range
      [(value)]="band"
      style="--fx-slider-length: 14rem"
      aria-label="Band"
    />
    <span class="text-sm text-fx-fg-muted">{{ level() }} / {{ band() }}</span>
  `,
})
export class SliderVerticalExample {
  protected readonly level = signal<FxSliderValue>(60);
  protected readonly band = signal<FxSliderValue>([20, 70]);
}
