import { CdkContextMenuTrigger } from '@angular/cdk/menu';
import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FxMenu } from './menu';

/**
 * Opens an `fx-menu` at the pointer on right click, Shift+F10 or the context menu key (browsers fire `contextmenu`
 * for both keys). The menu is always tiered; ARIA state, focus and Escape are handled by the CDK.
 * `[fxContextMenuDisabled]` keeps the native browser menu.
 *
 * ```html
 * <div [fxContextMenuTrigger]="menu" tabindex="0">Right click me</div>
 * <fx-menu #menu [items]="items" />
 * ```
 */
@Directive({
  selector: '[fxContextMenuTrigger]',
  hostDirectives: [
    { directive: CdkContextMenuTrigger, inputs: ['cdkContextMenuDisabled: fxContextMenuDisabled'] },
  ],
})
export class FxContextMenuTrigger {
  readonly menu = input.required<FxMenu>({ alias: 'fxContextMenuTrigger' });

  constructor() {
    const trigger = inject(CdkContextMenuTrigger, { self: true });
    effect(() => {
      const menu = this.menu();
      menu.contextual.set(true);
      trigger.menuTemplateRef = menu.template();
    });
    // The CDK only returns focus for button triggers. Once the menu is gone and focus fell back to the page
    // (Escape, item chosen), put it back on the host; a click on another element has moved it by then.
    const host: HTMLElement = inject(ElementRef).nativeElement;
    trigger.closed.pipe(takeUntilDestroyed()).subscribe(() =>
      setTimeout(() => {
        if (!document.activeElement || document.activeElement === document.body) {
          host.focus();
        }
      }),
    );
  }
}
