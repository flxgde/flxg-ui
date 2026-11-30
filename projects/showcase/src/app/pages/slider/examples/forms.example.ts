import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FxSlider } from '@flxgde/ui/slider';

@Component({
  selector: 'sc-slider-forms-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FxSlider],
  template: `
    <div class="w-full max-w-sm">
      <fx-slider [formControl]="budget" required aria-label="Budget" />
    </div>
    <span class="text-sm text-fx-fg-muted">
      @if (budget.invalid && budget.touched) {
        Pick a budget above 0.
      } @else {
        value: {{ budget.value }}. Tab through the slider while it is 0 to see the error state.
      }
    </span>
  `,
})
export class SliderFormsExample {
  protected readonly budget = new FormControl<number>(0, {
    nonNullable: true,
    validators: Validators.min(1),
  });
}
