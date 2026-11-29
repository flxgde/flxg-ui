import { OverlayRef } from '@angular/cdk/overlay';

const SAFETY_MARGIN_MS = 50;
const BACKDROP_SHOWING = 'cdk-overlay-backdrop-showing';

/** Longest value of a `transition-duration` / `transition-delay` list in ms. */
function longest(value: string): number {
  const times = value.split(',').map((part) => parseFloat(part) * (part.includes('ms') ? 1 : 1000));
  return Math.max(0, ...times.filter((time) => !Number.isNaN(time)));
}

/** Longest `transition-duration` of an element in ms (0 = nothing animates) and its longest delay. */
function transitionTimes(element: Element): { duration: number; delay: number } {
  const style = getComputedStyle(element);
  return { duration: longest(style.transitionDuration), delay: longest(style.transitionDelay) };
}

/**
 * Building block, not part of the documented API. Leave animation for elements that are removed by code (CDK overlays), not by `@if`/`@for` (use `animate.leave`
 * there). Sets `data-leaving` on `elements` (style it with `data-leaving:opacity-0` and the like), makes them `inert` (no
 * clicks, no focus; `options.inert: false` for in-flow elements whose focus you handle yourself) and calls `done` once their transitions ended – or after the longest duration plus 50 ms, whichever comes
 * first. `done` runs synchronously when nothing animates (duration 0, `prefers-reduced-motion`, detached element).
 * Returns a function that cancels the leave (the elements stay; `done` is not called).
 */
export function fxLeave(
  elements: (Element | null | undefined)[],
  done: () => void,
  options: { inert?: boolean } = {},
): () => void {
  const targets = elements.filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.isConnected,
  );
  const times = targets.map(transitionTimes);
  const duration = Math.max(0, ...times.map((t) => t.duration));
  const total = Math.max(0, ...times.map((t) => t.duration + t.delay));
  if (duration === 0) {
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
    if (event.target === event.currentTarget && elapsed >= duration - 1) finish();
  };
  const removeListeners = () => {
    for (const el of targets) el.removeEventListener('transitionend', onEnd);
  };
  for (const el of targets) {
    el.setAttribute('data-leaving', '');
    el.inert = options.inert ?? true;
    el.addEventListener('transitionend', onEnd);
  }
  const timer = setTimeout(finish, total + SAFETY_MARGIN_MS);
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
 * Building block, not part of the documented API. `fxLeave` for an overlay: the pane and its content root leave together (the backdrop fades out with them), then `finish` runs
 * (default: dispose the overlay). Restore focus *before* calling this, it must not wait for the animation.
 */
export function fxLeaveOverlay(
  ref: OverlayRef,
  finish: () => void = () => ref.dispose(),
): () => void {
  const pane = ref.overlayElement;
  const backdrop = ref.backdropElement;
  const cancel = fxLeave([pane, pane.firstElementChild], finish);
  // The backdrop fades out together with the panel instead of after the disposal (the CDK would start it only then).
  if (pane.hasAttribute('data-leaving')) {
    backdrop?.classList.remove(BACKDROP_SHOWING);
    // The pane is inert, but the fading backdrop would still catch the next click (e.g. on a button that opens another overlay).
    if (backdrop) backdrop.style.pointerEvents = 'none';
  }
  return () => {
    cancel();
    if (pane.isConnected && !pane.hasAttribute('data-leaving')) {
      backdrop?.classList.add(BACKDROP_SHOWING);
      if (backdrop) backdrop.style.pointerEvents = '';
    }
  };
}
