import { CdkMenuTrigger } from '@angular/cdk/menu';
import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import { FxPlacement, fxConnectedPositions } from '@flxg/ui';
import { FxMenu } from './menu';
import { fxAnimateMenuLeave } from './menu-leave';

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
    fxAnimateMenuLeave(trigger, inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
    effect(() => {
      trigger.menuTemplateRef = this.menu().template();
      trigger.menuPosition = fxConnectedPositions(this.position());
    });
  }
}
