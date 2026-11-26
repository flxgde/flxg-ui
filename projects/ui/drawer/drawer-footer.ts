import { Directive } from '@angular/core';

/** Footer area of `fx-drawer`, typically the action buttons: `<div fxDrawerFooter>…</div>`. */
@Directive({
  selector: '[fxDrawerFooter]',
  host: { class: 'flex flex-wrap items-center justify-end gap-2' },
})
export class FxDrawerFooter {}
