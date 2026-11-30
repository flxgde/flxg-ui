import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxToggle } from '@flxgde/ui/toggle';

@Component({
  selector: 'sc-toggle-states-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxToggle],
  template: `
    <fx-toggle disabled>Disabled</fx-toggle>
    <fx-toggle disabled [value]="true">Disabled on</fx-toggle>
    <fx-toggle invalid [touched]="true">Invalid</fx-toggle>
    <fx-toggle style="--fx-toggle-width: 3rem; --fx-toggle-height: 1.625rem" [value]="true"
      >Large</fx-toggle
    >
  `,
})
export class ToggleStatesExample {}
