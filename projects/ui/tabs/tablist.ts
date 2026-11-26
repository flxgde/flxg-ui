import { FocusKeyManager } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  computed,
  contentChildren,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FxTab } from './tab';
import { FX_TABLIST, FX_TABS, FxTablistContext } from './tabs.tokens';

/**
 * Row of `fx-tab`s with `role="tablist"`. Arrow keys move the focus between tabs (disabled ones are
 * skipped, wraps around), Home / End jump to the first / last tab.
 */
@Component({
  selector: 'fx-tablist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: FX_TABLIST, useExisting: FxTablist }],
  host: {
    role: 'tablist',
    'aria-orientation': 'horizontal',
    class:
      'flex gap-(--fx-tabs-gap,0) overflow-x-auto overflow-y-hidden border-b border-fx-border [scrollbar-width:thin]',
    '(keydown)': 'onKeydown($event)',
  },
  template: '<ng-content />',
})
export class FxTablist implements FxTablistContext {
  protected readonly tabs = inject(FX_TABS);
  private readonly dir = inject(Directionality);
  private readonly items = contentChildren(FxTab, { descendants: true });
  private readonly manager = new FocusKeyManager(this.items, inject(Injector))
    .withWrap()
    .withHomeAndEnd();

  /** The tab that is reachable with Tab: the selected one, else the first enabled one. */
  readonly stop = computed(() => {
    const items = this.items();
    const selected = items.find((t) => t.currentValue() === this.tabs.value() && !t.disabled);
    return (selected ?? items.find((t) => !t.disabled))?.currentValue();
  });

  constructor() {
    this.manager.change.pipe(takeUntilDestroyed()).subscribe((index) => {
      const tab = this.items()[index];
      if (tab && this.tabs.selectOnFocus()) this.tabs.select(tab.currentValue()!);
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as Node;
    const current = this.items().find((t) => t.host.nativeElement.contains(target));
    if (!current) return;
    this.manager.updateActiveItem(current);
    this.manager.withHorizontalOrientation(this.dir.value === 'rtl' ? 'rtl' : 'ltr');
    this.manager.onKeydown(event);
  }
}
