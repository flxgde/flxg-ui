import { DestroyRef, Signal, computed, inject, signal } from '@angular/core';

export type CopyResult = 'copied' | 'failed';

export interface CopyFeedback {
  /** The last result while it is shown, `null` otherwise. */
  readonly result: Signal<CopyResult | null>;
  /** True while a successful copy is acknowledged. */
  readonly copied: Signal<boolean>;
  /** Shows `result` for the configured duration, restarting the timer. */
  show(result?: CopyResult): void;
  /** Hides the feedback at once. */
  reset(): void;
}

/** "Copied" feedback that disappears after `durationMs`; the timer is cleared with the injection context. */
export function copyFeedback(durationMs: number): CopyFeedback {
  const result = signal<CopyResult | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let destroyed = false;
  const reset = (): void => {
    clearTimeout(timer);
    result.set(null);
  };
  inject(DestroyRef).onDestroy(() => {
    destroyed = true;
    clearTimeout(timer);
  });
  return {
    result: result.asReadonly(),
    copied: computed(() => result() === 'copied'),
    show: (value = 'copied') => {
      if (destroyed) return; // a clipboard write may resolve after the component is gone
      result.set(value);
      clearTimeout(timer);
      timer = setTimeout(() => result.set(null), durationMs);
    },
    reset,
  };
}
