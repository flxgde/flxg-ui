import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FxInput } from '@flxgde/ui/input';

@Component({
  selector: 'sc-input-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxInput],
  template: `
    <!-- 'size' is a native attribute, hence fxSize -->
    <input fxInput fxSize="sm" placeholder="sm" />
    <input fxInput placeholder="md" />
    <input fxInput fxSize="lg" placeholder="lg" />
  `,
})
export class InputSizesExample {}
