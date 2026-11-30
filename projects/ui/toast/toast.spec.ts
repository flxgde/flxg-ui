import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component, TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxToast } from './toast.service';
import { FxToastTemplateContext } from './toast.types';

@Component({
  template: `<ng-template #tpl let-message let-dismiss="dismiss">
    <span>{{ message.data.name }}</span>
    <button (click)="dismiss()">Undo</button>
  </ng-template>`,
})
class TemplateHost {
  readonly tpl = viewChild.required<TemplateRef<FxToastTemplateContext>>('tpl');
}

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

  it('renders a custom template with the message, lets it dismiss and still announces the summary', () => {
    const fixture = TestBed.createComponent(TemplateHost);
    fixture.detectChanges();
    const toast = TestBed.inject(FxToast);
    const announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce');

    toast.info('Item moved', undefined, {
      life: 0,
      template: fixture.componentInstance.tpl(),
      data: { name: 'Invoice 42' },
    });
    TestBed.tick();
    const overlay = document.querySelector('.cdk-overlay-container') as HTMLElement;
    expect(overlay.textContent).toContain('Invoice 42');
    expect(overlay.textContent).not.toContain('Item moved');
    expect(announce).toHaveBeenCalledWith('Item moved', 'polite');

    [...overlay.querySelectorAll('button')].find((b) => b.textContent === 'Undo')!.click();
    TestBed.tick();
    expect(toast.messages()).toEqual([]);
  });

  it('Escape closes the toast that has focus and focus moves to the next toast', () => {
    const toast = TestBed.inject(FxToast);
    toast.info('First', undefined, { life: 0 });
    toast.info('Second', undefined, { life: 0 });
    TestBed.tick();
    const buttons = document.querySelectorAll<HTMLButtonElement>('fx-toast-item button');
    buttons[0].focus();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    TestBed.tick();
    expect(toast.messages().map((m) => m.summary)).toEqual(['Second']);
    expect(document.activeElement).toBe(buttons[1]);
  });

  it('returns focus to where it came from when the last focused toast closes', () => {
    const toast = TestBed.inject(FxToast);
    const opener = document.body.appendChild(document.createElement('button'));
    opener.focus();
    toast.info('Only', undefined, { life: 0 });
    TestBed.tick();
    document.querySelector<HTMLButtonElement>('fx-toast-item button')!.focus();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    TestBed.tick();
    expect(toast.messages()).toEqual([]);
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });
});
