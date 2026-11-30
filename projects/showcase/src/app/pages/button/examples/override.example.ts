import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxButton } from '@flxgde/ui/button';

@Component({
  selector: 'sc-button-override-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxButton],
  template: `
    <button fxButton style="--fx-button-radius: 999px">Pill</button>
    <button fxButton severity="success" style="--fx-success: oklch(0.55 0.2 180)">
      Custom color
    </button>
  `,
})
export class ButtonOverrideExample {}
