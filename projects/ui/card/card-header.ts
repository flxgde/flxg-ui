import { Directive } from '@angular/core';

/** Marks custom header content: `<div fxCardHeader>…</div>` (replaces `header`/`subheader`). */
@Directive({ selector: '[fxCardHeader]' })
export class FxCardHeader {}
