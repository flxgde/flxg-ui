import { CdkContextMenuTrigger } from '@angular/cdk/menu';
import { DOCUMENT, DestroyRef, Directive, ElementRef, effect, inject, input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FxMenu } from './menu';

/** "Is the event target interactive" (not the tabbable set of `FX_FOCUSABLE`): includes `summary` and every `[tabindex]`. */
const INTERACTIVE =
  'button, a[href], input, select, textarea, summary, [contenteditable], [tabindex]';

/**
 * Opens an `fx-menu` at the pointer on right click, Shift+F10 or the context menu key (browsers fire `contextmenu`
 * for both keys). The menu is always tiered (the same `fx-menu` may also be used by `[fxMenuTrigger]`, which keeps
 * its own behavior). A host that is not focusable gets `tabindex="0"` so the keyboard reaches it.
 * `[fxContextMenuDisabled]` keeps the native browser menu.
 *
 * ```html
 * <div [fxContextMenuTrigger]="menu">Right click me</div>
 * <fx-menu #menu [items]="items" />
 * ```
 */
@Directive({
  selector: '[fxContextMenuTrigger]',
  hostDirectives: [
    { directive: CdkContextMenuTrigger, inputs: ['cdkContextMenuDisabled: fxContextMenuDisabled'] },
  ],
  host: { '[attr.tabindex]': 'tabindex' },
})
export class FxContextMenuTrigger {
  readonly menu = input.required<FxMenu>({ alias: 'fxContextMenuTrigger' });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly tabindex = this.host.matches(INTERACTIVE) ? null : '0';

  constructor() {
    const doc = inject(DOCUMENT);
    const trigger = inject(CdkContextMenuTrigger, { self: true });
    // Read by the root of the menu template (`tiered`); the regular trigger passes no data.
    trigger.menuData = { tiered: true };
    effect(() => (trigger.menuTemplateRef = this.menu().template()));

    // `CdkContextMenuTrigger` never restores focus (the regular `CdkMenuTrigger` does). When focus was inside
    // the menu as it closed (Escape, command), put it back on the host. After a click outside it is already
    // elsewhere (or on the body) and stays there.
    let timer: ReturnType<typeof setTimeout> | undefined;
    trigger.closed.pipe(takeUntilDestroyed()).subscribe(() => {
      if (doc.activeElement?.closest('[role=menu]')) {
        timer = setTimeout(() => this.host.focus());
      }
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}
