import { Directive } from '@angular/core';

/** Extra controls on the right side of the header: `<div fxPanelActions>…</div>`. */
@Directive({ selector: '[fxPanelActions]', host: { class: 'flex items-center gap-1' } })
export class FxPanelActions {}
