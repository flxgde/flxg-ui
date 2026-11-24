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
});
