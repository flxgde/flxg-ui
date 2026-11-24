import { Directive } from '@angular/core';

/** Marks footer content, e.g. action buttons: `<div fxCardFooter>…</div>`. */
@Directive({ selector: '[fxCardFooter]', host: { class: 'flex flex-wrap items-center gap-2' } })
export class FxCardFooter {}
