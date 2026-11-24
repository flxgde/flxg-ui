import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

/** Showcase-only: error messages of a Signal Forms field, shown once it is touched. */
@Component({
  selector: 'sc-field-errors',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @let state = field()();
    @if (state.touched() && state.invalid()) {
      @for (error of state.errors(); track error) {
        <small class="text-xs text-fx-danger">{{ error.message }}</small>
      }
    }
  `,
})
export class ScFieldErrors {
  readonly field = input.required<FieldTree<unknown>>();
}
