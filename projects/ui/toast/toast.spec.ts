import { TestBed } from '@angular/core/testing';
import { FxToast } from './toast.service';

describe('FxToast', () => {
  afterEach(() => vi.useRealTimers());

  it('shows toasts in the overlay, auto-dismisses and closes via button', async () => {
    vi.useFakeTimers();
    const toast = TestBed.inject(FxToast);
    const overlay = () => document.querySelector('.cdk-overlay-container') as HTMLElement;

    toast.success('Saved', 'All good', { life: 1000 });
    toast.error('Failed', undefined, { life: 0 });
    TestBed.tick();
    expect(overlay().textContent).toContain('Saved');
    expect(overlay().textContent).toContain('Failed');

    vi.advanceTimersByTime(1000);
    TestBed.tick();
    expect(overlay().textContent).not.toContain('Saved');
    expect(overlay().textContent).toContain('Failed'); // life 0 = sticky

    overlay().querySelector<HTMLButtonElement>('button[aria-label]')!.click();
    TestBed.tick();
    expect(toast.messages()).toEqual([]);
  });

  it('does not dismiss a hovered toast and does so after the remaining time once left', () => {
    vi.useFakeTimers();
    const toast = TestBed.inject(FxToast);
    const overlay = () => document.querySelector('.cdk-overlay-container') as HTMLElement;
    toast.info('Hovered', undefined, { life: 1000 });
    TestBed.tick();
    const item = overlay().querySelector('fx-toast-item')!;

    vi.advanceTimersByTime(400);
    item.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(5000);
    TestBed.tick();
    expect(toast.messages().length).toBe(1);

    item.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(500);
    expect(toast.messages().length).toBe(1);
    vi.advanceTimersByTime(100);
    expect(toast.messages()).toEqual([]);
  });

  it('dismisses the newest toast on Escape', () => {
    const toast = TestBed.inject(FxToast);
    toast.info('First', undefined, { life: 0 });
    toast.info('Second', undefined, { life: 0 });
    TestBed.tick();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(toast.messages().map((m) => m.summary)).toEqual(['First']);
  });

  it('ignores Escape that was handled already or while another overlay is open', () => {
    const toast = TestBed.inject(FxToast);
    toast.info('Stays', undefined, { life: 0 });
    TestBed.tick();

    const handled = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    handled.preventDefault();
    document.dispatchEvent(handled);
    expect(toast.messages().length).toBe(1);

    const other = document.createElement('div');
    other.className = 'cdk-overlay-pane';
    document.body.append(other);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(toast.messages().length).toBe(1);
    other.remove();
  });
});
