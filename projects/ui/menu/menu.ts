import { NgTemplateOutlet } from '@angular/common';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  booleanAttribute,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FX_OVERLAY_PANEL, injectId } from '@flxg/ui';
import { FxMenuLink } from './menu-link';
import { MENU_ITEM } from './menu.styles';
import { FxMenuItem } from './menu.types';

/**
 * Action menu built on `@angular/cdk/menu` (arrow keys, typeahead, Escape, focus handling).
 * Open it with `[fxMenuTrigger]` (or `[fxContextMenuTrigger]`, always tiered). Items with `items` render as groups (or submenus with `tiered`); items with `routerLink` or `url` are links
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
  imports: [CdkMenu, CdkMenuItem, CdkMenuTrigger, RouterLink, NgTemplateOutlet, FxMenuLink],
  templateUrl: './menu.html',
})
export class FxMenu {
  protected readonly panelClass = FX_OVERLAY_PANEL;
  protected readonly itemClass = MENU_ITEM;
  protected readonly id = injectId('fx-menu');
  readonly items = input.required<FxMenuItem[]>();
  /**
   * Items with `items` open a submenu (ArrowRight / ArrowLeft, any depth) instead of rendering as a group heading
   * (PrimeNG `p-tieredMenu`). Without it only the root list renders groups; every `items` below is a submenu.
   */
  readonly tiered = input(false, { transform: booleanAttribute });

  /** @internal Set by `FxContextMenuTrigger`: context menus are always tiered. */
  readonly contextual = signal(false);
  protected readonly isTiered = computed(() => this.tiered() || this.contextual());

  /** @internal Used by `FxMenuTrigger`. */
  readonly template = viewChild.required<TemplateRef<unknown>>('menu');

  private readonly submenuContexts = new Map<string, { $implicit: number[] }>();

  /** Children of the (sub)menu at `path` (indexes into the nested `items`); read lazily so reassigned items show up. */
  protected listAt(path: number[]): FxMenuItem[] {
    let list = this.items();
    for (const index of path) {
      list = list[index]?.items ?? [];
    }
    return list;
  }

  protected at(path: number[], ...index: number[]): number[] {
    return [...path, ...index];
  }

  /** Stable per path: the CDK caches the first `menuData` of a trigger, so it only carries the path. */
  protected submenuData(path: number[]): { $implicit: number[] } {
    const key = path.join('.');
    let data = this.submenuContexts.get(key);
    if (!data) {
      data = { $implicit: path };
      this.submenuContexts.set(key, data);
    }
    return data;
  }

  protected triggerId(path: number[]): string {
    return `${this.id}-t${path.join('-')}`;
  }

  /** Id of the trigger item that names the submenu at `path` (`null` for the root menu). */
  protected labelId(path: number[]): string | null {
    if (!path.length) {
      return null;
    }
    const parent = this.listAt(path.slice(0, -1))[path[path.length - 1]];
    return parent?.id ?? this.triggerId(path);
  }

  /** A group or submenu without a visible entry (recursively) is hidden together with its heading / trigger. */
  protected hasVisibleChild(group: FxMenuItem): boolean {
    return !!group.items?.some(
      (child) =>
        child.visible !== false &&
        !child.separator &&
        (!child.items || this.hasVisibleChild(child)),
    );
  }

  protected run(event: Event, item: FxMenuItem): void {
    if (!item.disabled) {
      item.command?.({ originalEvent: event, item });
    }
  }
}
