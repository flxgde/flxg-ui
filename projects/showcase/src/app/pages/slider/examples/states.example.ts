import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxSlider } from '@flxgde/ui/slider';

@Component({
  selector: 'sc-slider-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSlider],
  template: `
    <div class="flex w-full max-w-sm flex-col gap-4">
      <fx-slider disabled [value]="30" aria-label="Disabled" />
      <fx-slider invalid [touched]="true" [value]="0" aria-label="Invalid" />
      <fx-slider
        [value]="70"
        style="--fx-slider-track-size: 0.75rem; --fx-slider-thumb-size: 1.5rem"
        aria-label="Large"
      />
    </div>
  `,
})
export class SliderStatesExample {}
