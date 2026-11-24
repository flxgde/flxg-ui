import { Directive, ElementRef, inject, input } from '@angular/core';
import { FxPopover } from './popover';

/** Opens / closes an `fx-popover` on click and reflects its state for assistive technology. */
@Directive({
  selector: '[fxPopoverTrigger]',
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'popover().isOpen()',
    '[attr.aria-controls]': 'popover().isOpen() ? popover().id : null',
    '(click)': 'popover().toggle(host)',
  },
})
export class FxPopoverTrigger {
  protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly popover = input.required<FxPopover>({ alias: 'fxPopoverTrigger' });
}
