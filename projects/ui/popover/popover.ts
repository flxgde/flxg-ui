import {
  OverlayRef,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FxPlacement, injectId } from '@flxgde/ui';
import {
  FX_FOCUSABLE,
  FX_OVERLAY_PANEL,
  FX_VIEWPORT_MARGIN,
  fxConnectedPositions,
  fxLeaveOverlay,
} from '@flxgde/ui/private';
import { Subscription } from 'rxjs';

/**
 * Floating panel with arbitrary content, opened by `[fxPopoverTrigger]`. Closes on Escape (focus returns to the
 * trigger) and on outside click (focus stays where the user clicked).
 *
 * ```html
 * <button fxButton [fxPopoverTrigger]="filter">Filter</button>
 * <fx-popover #filter aria-label="Filter">…<button (click)="filter.close()">OK</button></fx-popover>
 * ```
 *
 * CSS variables: `--fx-overlay-radius`, `--fx-popover-padding`.
 */
@Component({
  selector: 'fx-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  exportAs: 'fxPopover',
  templateUrl: './popover.html',
})
export class FxPopover {
  private readonly injector = inject(Injector);
  private readonly vcr = inject(ViewContainerRef);
  private readonly content = viewChild.required<TemplateRef<unknown>>('content');
  private overlayRef?: OverlayRef;
  private origin?: HTMLElement;
  private subscriptions?: Subscription[];

  protected readonly panelClass = FX_OVERLAY_PANEL;
  readonly id = injectId('popover');
  readonly position = input<FxPlacement>('bottom-start');
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  readonly closed = output();
  readonly isOpen = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.overlayRef?.dispose());
  }

  toggle(origin: HTMLElement): void {
    if (this.isOpen()) this.close();
    else this.open(origin);
  }

  open(origin: HTMLElement): void {
    if (this.isOpen()) return;
    this.origin = origin;
    const ref = this.createOverlay(origin);
    ref.attach(new TemplatePortal(this.content(), this.vcr));
    this.isOpen.set(true);
    afterNextRender(
      () => {
        const pane = ref.overlayElement;
        (
          pane.querySelector<HTMLElement>(FX_FOCUSABLE) ??
          pane.querySelector<HTMLElement>('[role=dialog]')
        )?.focus();
      },
      { injector: this.injector },
    );
  }

  /** Closes the popover; focus goes back to the trigger (not after an outside click, which focuses elsewhere). */
  close(restoreFocus = true): void {
    if (!this.isOpen()) return;
    const ref = this.overlayRef;
    // Unsubscribed before the leave: the overlay stays attached while it leaves, and the CDK sends keys only to the
    // topmost overlay with subscribers, so a closing popover would swallow the next Escape (of a dialog below).
    this.subscriptions?.forEach((subscription) => subscription.unsubscribe());
    this.subscriptions = undefined;
    this.isOpen.set(false);
    if (restoreFocus) this.origin?.focus();
    this.closed.emit();
    if (ref) fxLeaveOverlay(ref, () => ref.detach());
  }

  private createOverlay(origin: HTMLElement): OverlayRef {
    this.overlayRef?.dispose();
    const ref = createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, origin)
        .withPositions(fxConnectedPositions(this.position()))
        .withViewportMargin(FX_VIEWPORT_MARGIN),
      scrollStrategy: createRepositionScrollStrategy(this.injector),
    });
    this.subscriptions = [
      ref.keydownEvents().subscribe((e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault(); // handled: other Escape listeners (toast) must ignore it
        this.close();
      }),
      ref.outsidePointerEvents().subscribe((e) => {
        if (!origin.contains(e.target as Node)) this.close(false);
      }),
    ];
    this.overlayRef = ref;
    return ref;
  }
}
