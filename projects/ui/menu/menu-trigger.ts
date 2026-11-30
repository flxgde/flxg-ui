import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Directive, effect, inject, input } from '@angular/core';
import { FxPlacement } from '@flxgde/ui';
import { fxConnectedPositions } from '@flxgde/ui/private';
import { FxMenu } from './menu';

/** Opens an `fx-menu` on click / Enter / ArrowDown. ARIA state is handled by the CDK. */
@Directive({
  selector: '[fxMenuTrigger]',
  hostDirectives: [CdkMenuTrigger],
})
export class FxMenuTrigger {
  readonly menu = input.required<FxMenu>({ alias: 'fxMenuTrigger' });
  readonly position = input<FxPlacement>('bottom-start', { alias: 'menuPosition' });

  constructor() {
    const trigger = inject(CdkMenuTrigger, { self: true });
    effect(() => {
      trigger.menuTemplateRef = this.menu().template();
      trigger.menuPosition = fxConnectedPositions(this.position());
    });
  }
}
