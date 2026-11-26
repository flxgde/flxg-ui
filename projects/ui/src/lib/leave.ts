import { OverlayRef } from '@angular/cdk/overlay';

const SAFETY_MARGIN_MS = 50;

/** Longest value of a `transition-duration` / `transition-delay` list in ms. */
function longest(value: string): number {
  const times = value.split(',').map((part) => parseFloat(part) * (part.includes('ms') ? 1 : 1000));
  return Math.max(0, ...times.filter((time) => !Number.isNaN(time)));
}

/** Longest `transition-duration + transition-delay` of an element in ms (0 = nothing animates). */
function transitionTime(element: Element): number {
  const style = getComputedStyle(element);
  return longest(style.transitionDuration) + longest(style.transitionDelay);
}

/**
 * Leave animation for elements that are removed by code (CDK overlays), not by `@if`/`@for` (use `animate.leave`
 * there). Sets `data-leaving` on `elements` (style it with `data-leaving:opacity-0` and the like), makes them `inert` (no
 * clicks, no focus) and calls `done` once their transitions ended – or after the longest duration plus 50 ms, whichever comes
 * first. `done` runs synchronously when nothing animates (duration 0, `prefers-reduced-motion`, detached element).
 * Returns a function that cancels the leave (the elements stay; `done` is not called).
 */
export function fxLeave(elements: (Element | null | undefined)[], done: () => void): () => void {
  const targets = elements.filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.isConnected,
  );
  const time = Math.max(0, ...targets.map(transitionTime));
  if (time === 0) {
    done();
    return () => undefined;
  }
  const finish = () => {
    clearTimeout(timer);
    removeListeners();
    done();
  };
  const onEnd = (event: Event) => {
    const elapsed = (event as TransitionEvent).elapsedTime * 1000;
    if (event.target === event.currentTarget && elapsed >= time - 1) finish();
  };
  const removeListeners = () => {
    for (const el of targets) el.removeEventListener('transitionend', onEnd);
  };
  for (const el of targets) {
    el.setAttribute('data-leaving', '');
    el.inert = true;
    el.addEventListener('transitionend', onEnd);
  }
  const timer = setTimeout(finish, time + SAFETY_MARGIN_MS);
  return () => {
    clearTimeout(timer);
    removeListeners();
    for (const el of targets) {
      el.removeAttribute('data-leaving');
      el.inert = false;
    }
  };
}

/**
 * `fxLeave` for an overlay: the pane and its content root leave together (the CDK backdrop has its own 400 ms fade and is left alone), then `finish` runs
 * (default: dispose the overlay). Restore focus *before* calling this, it must not wait for the animation.
 */
export function fxLeaveOverlay(
  ref: OverlayRef,
  finish: () => void = () => ref.dispose(),
): () => void {
  const pane = ref.overlayElement;
  return fxLeave([pane, pane.firstElementChild], finish);
}
