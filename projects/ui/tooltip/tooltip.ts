import { AriaDescriber } from '@angular/cdk/a11y';
import {
  OverlayRef,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  booleanAttribute,
  effect,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { FxPlacement, fxConnectedPositions, fxLeaveOverlay } from '@flxg/ui';
import { FxTooltipPanel } from './tooltip-panel';

const TOOLTIP_VARS = ['--fx-tooltip-bg', '--fx-tooltip-fg', '--fx-tooltip-max-width'];

/**
 * Short hint on hover and keyboard focus. The text is also exposed to screen readers via
 * `aria-describedby`.
 *
 * ```html
 * <button fxButton iconOnly aria-label="Delete" fxTooltip="Delete entry" tooltipPosition="right">…</button>
 * ```
 *
 * CSS variables: `--fx-tooltip-bg`, `--fx-tooltip-fg`, `--fx-tooltip-max-width`.
 */
@Directive({
  selector: '[fxTooltip]',
  host: {
    '(mouseenter)': 'show()',
    '(focusin)': 'show(0)',
    '(mouseleave)': 'hide()',
    '(focusout)': 'hide()',
    '(keydown.escape)': 'hide()',
  },
})
export class FxTooltip {
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private overlayRef?: OverlayRef;
  private timer?: ReturnType<typeof setTimeout>;
  private cancelLeave?: () => void;

  readonly text = input<string | null | undefined>(undefined, { alias: 'fxTooltip' });
  readonly position = input<FxPlacement>('top', { alias: 'tooltipPosition' });
  readonly disabled = input(false, { alias: 'tooltipDisabled', transform: booleanAttribute });
  readonly showDelay = input(300, { alias: 'tooltipShowDelay', transform: numberAttribute });

  constructor() {
    const describer = inject(AriaDescriber);
    effect((onCleanup) => {
      const text = this.text();
      if (!text) return;
      describer.describe(this.host, text);
      onCleanup(() => describer.removeDescription(this.host, text));
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      this.overlayRef?.dispose();
    });
  }

  show(delay = this.showDelay()): void {
    if (this.disabled() || !this.text()) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.attach(), delay);
  }

  hide(): void {
    clearTimeout(this.timer);
    const ref = this.overlayRef;
    if (!ref?.hasAttached() || this.cancelLeave) return;
    const cancel = fxLeaveOverlay(ref, () => {
      this.cancelLeave = undefined;
      ref.detach();
    });
    // Already finished synchronously (no animation): nothing to cancel later.
    this.cancelLeave = ref.hasAttached() ? cancel : undefined;
  }

  private attach(): void {
    this.overlayRef ??= createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, this.host)
        .withPositions(fxConnectedPositions(this.position()))
        .withPush(false),
      scrollStrategy: createRepositionScrollStrategy(this.injector),
    });
    if (this.cancelLeave) {
      // Shown again while it was fading out: keep the attached tooltip.
      this.cancelLeave();
      this.cancelLeave = undefined;
      return;
    }
    if (this.overlayRef.hasAttached()) return;
    this.copyCssVars(this.overlayRef.overlayElement);
    const ref = this.overlayRef.attach(new ComponentPortal(FxTooltipPanel));
    ref.setInput('text', this.text());
  }

  /** The overlay lives under `<body>`, so the tooltip variables set on the host are copied over. */
  private copyCssVars(pane: HTMLElement): void {
    const style = getComputedStyle(this.host);
    for (const name of TOOLTIP_VARS) {
      const value = style.getPropertyValue(name).trim();
      if (value) pane.style.setProperty(name, value);
      else pane.style.removeProperty(name);
    }
  }
}
