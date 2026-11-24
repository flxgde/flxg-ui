import { CdkMenu, CdkMenuItem } from '@angular/cdk/menu';
import { ChangeDetectionStrategy, Component, TemplateRef, input, viewChild } from '@angular/core';
import { FX_OVERLAY_PANEL } from '@flxg/ui';
import { FxMenuItem } from './menu.types';

/**
 * Action menu built on `@angular/cdk/menu` (arrow keys, typeahead, Escape, focus handling).
 * Open it with `[fxMenuTrigger]`.
 *
 * ```html
 * <button fxButton [fxMenuTrigger]="actions">Actions</button>
 * <fx-menu #actions [items]="[{ label: 'Edit', command: edit }, { separator: true },
 *                             { label: 'Delete', danger: true, command: remove }]" />
 * ```
 */
@Component({
  selector: 'fx-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  exportAs: 'fxMenu',
  imports: [CdkMenu, CdkMenuItem],
  templateUrl: './menu.html',
})
export class FxMenu {
  protected readonly panelClass = FX_OVERLAY_PANEL;
  readonly items = input.required<FxMenuItem[]>();

  /** @internal Used by `FxMenuTrigger`. */
  readonly template = viewChild.required<TemplateRef<unknown>>('menu');
}
