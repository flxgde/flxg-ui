import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Wrapper around the `fx-step-panel`s. */
@Component({
  selector: 'fx-step-panels',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: '<ng-content />',
})
export class FxStepPanels {}
