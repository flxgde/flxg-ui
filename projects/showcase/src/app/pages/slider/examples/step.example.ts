import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSlider, FxSliderValue } from '@flxgde/ui/slider';

@Component({
  selector: 'sc-slider-step-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSlider],
  template: `
    <div class="w-full max-w-sm">
      <fx-slider [(value)]="opacity" [min]="0" [max]="1" [step]="0.05" aria-label="Opacity" />
    </div>
    <span class="text-sm text-fx-fg-muted">value: {{ opacity() }} (step 0.05)</span>
  `,
})
export class SliderStepExample {
  protected readonly opacity = signal<FxSliderValue>(0.5);
}
