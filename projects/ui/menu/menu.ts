import { NgTemplateOutlet } from '@angular/common';
import { CdkMenu, CdkMenuItem } from '@angular/cdk/menu';
import { ChangeDetectionStrategy, Component, TemplateRef, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FX_OVERLAY_PANEL, injectId } from '@flxg/ui';
import { FxMenuLink } from './menu-link';
import { MENU_ITEM } from './menu.styles';
import { FxMenuItem } from './menu.types';

/**
 * Action menu built on `@angular/cdk/menu` (arrow keys, typeahead, Escape, focus handling).
 * Open it with `[fxMenuTrigger]`. Items with `items` render as groups; items with `routerLink` or `url` are links
 * (`routerLink` needs `provideRouter` only when such an item is rendered).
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
  imports: [CdkMenu, CdkMenuItem, RouterLink, NgTemplateOutlet, FxMenuLink],
  templateUrl: './menu.html',
})
export class FxMenu {
  protected readonly panelClass = FX_OVERLAY_PANEL;
  protected readonly itemClass = MENU_ITEM;
  protected readonly id = injectId('fx-menu');
  readonly items = input.required<FxMenuItem[]>();

  /** @internal Used by `FxMenuTrigger`. */
  readonly template = viewChild.required<TemplateRef<unknown>>('menu');

  /** A group without a visible child is hidden together with its heading. */
  protected hasVisibleChild(group: FxMenuItem): boolean {
    return !!group.items?.some((child) => child.visible !== false && !child.separator);
  }

  protected run(event: Event, item: FxMenuItem): void {
    if (!item.disabled) {
      item.command?.({ originalEvent: event, item });
    }
  }
}
