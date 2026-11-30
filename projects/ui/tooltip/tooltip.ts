import { AriaDescriber } from '@angular/cdk/a11y';
import {
  OverlayRef,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  ComponentRef,
  DOCUMENT,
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
import { FxPlacement } from '@flxgde/ui';
import { fxConnectedPositions, fxLeaveOverlay } from '@flxgde/ui/private';
import { FxTooltipPanel } from './tooltip-panel';

const TOOLTIP_VARS = ['--fx-tooltip-bg', '--fx-tooltip-fg', '--fx-tooltip-max-width'];

/**
 * Short hint on hover and keyboard focus. Escape dismisses it while it is visible (and is then not passed on, so
 * a surrounding dialog stays open); it shows again after the pointer left and re-entered or the focus returned.
 * The text is also exposed to screen readers via `aria-describedby`.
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
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private overlayRef?: OverlayRef;
  private timer?: ReturnType<typeof setTimeout>;
  private cancelLeave?: () => void;
  private panel?: ComponentRef<FxTooltipPanel>;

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
    effect(() => {
      if (this.disabled()) this.hide();
    });
    // A visible tooltip follows the bound text; empty text hides it (like `attach()`, which refuses it).
    effect(() => {
      const text = this.text();
      if (!this.panel) return;
      if (text) this.panel.setInput('text', text);
      else this.hide();
    });
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      this.stopEscapeListener();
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
      this.stopEscapeListener();
      this.panel = undefined;
      ref.detach();
    });
    // Already finished synchronously (no animation): nothing to cancel later.
    this.cancelLeave = ref.hasAttached() ? cancel : undefined;
  }

  private attach(): void {
    if (this.disabled() || !this.text()) return;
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
    this.panel = this.overlayRef.attach(new ComponentPortal(FxTooltipPanel));
    this.panel.setInput('text', this.text());
    // Escape dismisses a visible tooltip even if the focus is elsewhere (WCAG 1.4.13). Capture phase, so an
    // enclosing dialog does not close at the same time; without a visible tooltip the event is left alone.
    this.document.addEventListener('keydown', this.onKeydown, true);
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.overlayRef?.hasAttached() || this.cancelLeave) return;
    event.stopPropagation();
    this.hide();
  };

  private stopEscapeListener(): void {
    this.document.removeEventListener('keydown', this.onKeydown, true);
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
