import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FxSlider, FxSliderValue } from '@flxgde/ui/slider';

@Component({
  selector: 'sc-slider-basic-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxSlider],
  template: `
    <div class="w-full max-w-sm">
      <fx-slider [(value)]="volume" (slideEnded)="committed.set($event)" aria-label="Volume" />
    </div>
    <span class="text-sm text-fx-fg-muted">
      value: {{ volume() }}, last committed: {{ committed() }}
    </span>
  `,
})
export class SliderBasicExample {
  protected readonly volume = signal<FxSliderValue>(40);
  protected readonly committed = signal<FxSliderValue>(40);
}
