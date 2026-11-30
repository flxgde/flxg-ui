import { LiveAnnouncer } from '@angular/cdk/a11y';
import { OverlayRef, createGlobalPositionStrategy, createOverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Injectable, Injector, inject } from '@angular/core';
import { FxToastPosition, injectFxConfig } from '@flxgde/ui';
import { FxToastContainer } from './toast-container';
import { FxToastStore } from './toast.store';
import { FxToastMessage, FxToastOptions } from './toast.types';

const EDGE = '1rem';
/** Distance of the stack from the top / bottom edge, e.g. to sit below a sticky header. */
const EDGE_VERTICAL = 'var(--fx-toast-offset, 1rem)';

/**
 * Global notifications. No template element needed – the container is attached on first use.
 *
 * ```ts
 * private readonly toast = inject(FxToast);
 * this.toast.success('Saved');
 * this.toast.error('Error', 'Please try again', { life: 0 });
 * ```
 *
 * Escape closes the newest toast. Configure position and default life with `provideFxUi({ toast: { position: 'bottom-right' } })`.
 */
@Injectable({ providedIn: 'root' })
export class FxToast {
  private readonly config = injectFxConfig();
  private readonly injector = inject(Injector);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly store = inject(FxToastStore);
  private overlayRef?: OverlayRef;
  private nextId = 0;

  /** Currently visible toasts. */
  readonly messages = this.store.messages.asReadonly();

  show(options: FxToastOptions): number {
    const message: FxToastMessage = {
      id: ++this.nextId,
      severity: 'info',
      life: this.config.toast.life,
      closable: true,
      ...options,
    };
    this.ensureContainer();
    this.store.add(message);
    this.announcer.announce(
      [message.summary, message.detail].filter(Boolean).join('. '),
      message.severity === 'danger' ? 'assertive' : 'polite',
    );
    return message.id;
  }

  success(summary: string, detail?: string, options?: Partial<FxToastOptions>): number {
    return this.show({ ...options, summary, detail, severity: 'success' });
  }

  info(summary: string, detail?: string, options?: Partial<FxToastOptions>): number {
    return this.show({ ...options, summary, detail, severity: 'info' });
  }

  warn(summary: string, detail?: string, options?: Partial<FxToastOptions>): number {
    return this.show({ ...options, summary, detail, severity: 'warn' });
  }

  error(summary: string, detail?: string, options?: Partial<FxToastOptions>): number {
    return this.show({ ...options, summary, detail, severity: 'danger' });
  }

  dismiss(id: number): void {
    this.store.dismiss(id);
  }

  clear(): void {
    this.store.clear();
  }

  private ensureContainer(): void {
    if (this.overlayRef) return;
    const strategy = createGlobalPositionStrategy(this.injector);
    applyPosition(strategy, this.config.toast.position);
    this.overlayRef = createOverlayRef(this.injector, { positionStrategy: strategy });
    this.overlayRef.attach(new ComponentPortal(FxToastContainer, null, this.injector));
  }
}

function applyPosition(
  strategy: ReturnType<typeof createGlobalPositionStrategy>,
  position: FxToastPosition,
): void {
  const [vertical, horizontal] = position.split('-') as [
    'top' | 'bottom',
    'left' | 'center' | 'right',
  ];
  if (vertical === 'top') strategy.top(EDGE_VERTICAL);
  else strategy.bottom(EDGE_VERTICAL);
  if (horizontal === 'left') strategy.left(EDGE);
  else if (horizontal === 'right') strategy.right(EDGE);
  else strategy.centerHorizontally();
}
