import { FocusableOption } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { TAB_CLASSES } from './tabs.styles';
import { FX_TABLIST, FX_TABS, FxTabValue } from './tabs.tokens';

/**
 * One tab header inside `fx-tablist`. `value` links it to the `fx-tabpanel` with the same value.
 *
 * CSS variables: `--fx-tabs-gap` (set on the tablist), `--fx-tab-padding`.
 */
@Component({
  selector: 'fx-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tab',
    '[class]': 'classes',
    '[id]': 'tabs.tabId(value())',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-controls]': 'tabs.panelId(value())',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.tabindex]': 'tabStop() ? 0 : -1',
    '(click)': 'select()',
    '(keydown.enter)': 'onKey($event)',
    '(keydown.space)': 'onKey($event)',
  },
  template: '<ng-content />',
})
export class FxTab implements FocusableOption {
  protected readonly tabs = inject(FX_TABS);
  private readonly tablist = inject(FX_TABLIST);
  readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly classes = TAB_CLASSES;

  /** Identifies the tab (and its panel). */
  readonly value = input.required<FxTabValue>();
  /** A disabled tab cannot be selected and is skipped by the arrow keys. */
  readonly isDisabled = input(false, { alias: 'disabled', transform: booleanAttribute });

  protected readonly selected = computed(() => this.tabs.value() === this.value());
  protected readonly tabStop = computed(() => this.tablist.stop() === this.value());

  constructor() {
    effect(() => {
      if (this.selected() && this.tabs.scrollable()) {
        this.host.nativeElement.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      }
    });
  }

  /** For the CDK key manager (`FocusableOption`). */
  get disabled(): boolean {
    return this.isDisabled();
  }

  focus(): void {
    this.host.nativeElement.focus();
  }

  protected select(): void {
    if (!this.isDisabled()) this.tabs.select(this.value());
  }

  protected onKey(event: Event): void {
    event.preventDefault();
    this.select();
  }
}
