import { fxLeave } from './leave';

describe('fxLeave', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  function element(duration: string): HTMLElement {
    const el = document.createElement('div');
    el.style.transitionDuration = duration;
    document.body.append(el);
    return el;
  }

  it('finishes immediately when nothing animates (0 ms, reduced motion)', () => {
    const done = vi.fn();
    fxLeave([element('0ms')], done);
    expect(done).toHaveBeenCalledOnce();
  });

  it('marks the element, finishes after the duration and can be cancelled', () => {
    vi.useFakeTimers();
    const el = element('100ms');
    const done = vi.fn();
    fxLeave([el], done);
    expect(el.hasAttribute('data-leaving')).toBe(true);
    vi.advanceTimersByTime(100);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60);
    expect(done).toHaveBeenCalledOnce();

    const cancelled = vi.fn();
    const cancel = fxLeave([el], cancelled);
    cancel();
    vi.advanceTimersByTime(500);
    expect(cancelled).not.toHaveBeenCalled();
    expect(el.hasAttribute('data-leaving')).toBe(false);
  });
});
