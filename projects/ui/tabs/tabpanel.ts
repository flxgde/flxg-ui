import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  inject,
  input,
  afterNextRender,
  signal,
} from '@angular/core';
import { FxTabContent } from './tab-content';
import { FX_TABPANEL, FX_TABS, FxTabValue } from './tabs.tokens';

/**
 * Content of the tab with the same `value`. Inactive panels are `hidden` (their content stays alive).
 * Put the body in `<ng-template fxTabContent>` to create it only after the tab was selected once.
 */
@Component({
  selector: 'fx-tabpanel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  providers: [{ provide: FX_TABPANEL, useExisting: FxTabpanel }],
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'tabs.panelId(value())',
    '[attr.aria-labelledby]': 'tabs.tabId(value())',
    '[hidden]': '!active()',
    '[class]':
      'active() ? "block py-4 outline-none focus-visible:shadow-[0_0_0_var(--fx-ring-width)_var(--fx-ring-color)] " + fade() : "hidden"',
  },
  template: `
    <ng-content />
    @if (lazy(); as content) {
      @if (activated()) {
        <ng-container *ngTemplateOutlet="content.template" />
      }
    }
  `,
})
export class FxTabpanel {
  protected readonly tabs = inject(FX_TABS);
  private readonly contents = contentChildren(FxTabContent, { descendants: true });
  protected readonly lazy = computed(() => this.contents().find((c) => c.owner === this));

  /** Value of the tab this panel belongs to. */
  readonly value = input.required<FxTabValue>();

  protected readonly active = computed(() => this.tabs.value() === this.value());
  /**
   * Latch: true once the panel was active, stays true (lazy content is kept). An effect, not a `linkedSignal`: the
   * template reads it only when lazy content exists, and a lazy latch would miss an activation before that.
   */
  protected readonly activated = signal(false);
  /** Fade-in on switch; only after the first render, so the initial panel does not animate on first paint. */
  private readonly ready = signal(false);
  protected readonly fade = computed(() =>
    this.ready() ? 'transition-opacity duration-fx ease-fx-out starting:opacity-0' : '',
  );

  constructor() {
    afterNextRender(() => this.ready.set(true));
    effect(() => {
      if (this.active()) this.activated.set(true);
    });
  }
}
