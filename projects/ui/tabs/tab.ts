import { FocusableOption } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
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
    '(focus)': 'reveal()',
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

  /** `value()`, or `undefined` while the required input is not set yet (tablist reads siblings early). */
  readonly currentValue = computed<FxTabValue | undefined>(() => {
    try {
      return this.value();
    } catch {
      return undefined;
    }
  });

  protected readonly selected = computed(() => this.tabs.value() === this.value());
  protected readonly tabStop = computed(() => this.tablist.stop() === this.value());

  /** For the CDK key manager (`FocusableOption`). */
  get disabled(): boolean {
    return this.isDisabled();
  }

  focus(): void {
    this.host.nativeElement.focus();
  }

  protected select(): void {
    if (this.isDisabled()) return;
    this.tabs.select(this.value());
    this.reveal();
  }

  /** Scrolls the tablist (only it, never the page) so the tab is fully visible. Runs on user actions only. */
  protected reveal(): void {
    const tab = this.host.nativeElement;
    const list = tab.parentElement;
    if (!list) return;
    const t = tab.getBoundingClientRect();
    const l = list.getBoundingClientRect();
    if (t.left < l.left) list.scrollLeft -= l.left - t.left;
    else if (t.right > l.right) list.scrollLeft += t.right - l.right;
  }

  protected onKey(event: Event): void {
    event.preventDefault();
    this.select();
  }
}
