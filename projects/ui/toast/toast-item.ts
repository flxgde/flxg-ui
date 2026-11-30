import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { injectFxConfig } from '@flxgde/ui';
import { FX_SEVERITY_VARS, FxStatusIcon } from '@flxgde/ui/private';
import { TOAST_ITEM } from './toast.styles';
import { FxToastMessage, FxToastTemplateContext } from './toast.types';

/** A single toast. Rendered by the toast container – not meant to be used directly. */
@Component({
  selector: 'fx-toast-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FxStatusIcon, NgTemplateOutlet],
  host: {
    '[class]': 'classes()',
    '(mouseenter)': 'setHover(true)',
    '(mouseleave)': 'setHover(false)',
    '(focusin)': 'setFocus(true)',
    '(focusout)': 'setFocus(false)',
  },
  templateUrl: './toast-item.html',
})
export class FxToastItem {
  protected readonly config = injectFxConfig();

  readonly message = input.required<FxToastMessage>();
  readonly closeRequested = output();
  /** `true` while the pointer is over the toast or focus is inside it: the dismiss timer pauses. */
  readonly hold = output<boolean>();

  private readonly hovered = signal(false);
  private readonly focused = signal(false);
  protected readonly held = computed(() => this.hovered() || this.focused());

  protected readonly classes = computed(
    () => `${TOAST_ITEM} ${FX_SEVERITY_VARS[this.message().severity]}`,
  );

  protected readonly context = computed<FxToastTemplateContext>(() => ({
    $implicit: this.message(),
    dismiss: () => this.closeRequested.emit(),
  }));

  protected setHover(value: boolean): void {
    this.hovered.set(value);
    this.hold.emit(this.held());
  }

  protected setFocus(value: boolean): void {
    this.focused.set(value);
    this.hold.emit(this.held());
  }
}
