import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/**
 * @internal Browsers do not click an `<a>` on Space, and `CdkMenuItem` would only close the menu without running
 * the link. A capture listener (runs before the CDK's own `keydown` handler on the same element) turns Space into a
 * click, which the CDK, `routerLink` and `FxMenuItem.command` then handle like a mouse click.
 */
@Directive({ selector: 'a[fxMenuLink]' })
export class FxMenuLink {
  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const onKeydown = (event: KeyboardEvent) => {
      if (
        event.key === ' ' &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        el.click();
      }
    };
    el.addEventListener('keydown', onKeydown, true);
    inject(DestroyRef).onDestroy(() => el.removeEventListener('keydown', onKeydown, true));
  }
}
