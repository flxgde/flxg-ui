import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Wrapper around the `fx-tabpanel`s. */
@Component({
  selector: 'fx-tabpanels',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: '<ng-content />',
})
export class FxTabpanels {}
