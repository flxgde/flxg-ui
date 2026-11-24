import { Directive } from '@angular/core';

/** Footer area of `fx-dialog`, typically the action buttons: `<div fxDialogFooter>…</div>`. */
@Directive({
  selector: '[fxDialogFooter]',
  host: { class: 'flex flex-wrap items-center justify-end gap-2' },
})
export class FxDialogFooter {}
