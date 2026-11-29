import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxTooltip } from './tooltip';

describe('FxTooltip', () => {
  afterEach(() => vi.useRealTimers());

  it('describes the host and shows on hover after the delay, hides on leave', () => {
    vi.useFakeTimers();
    @Component({
      imports: [FxTooltip],
      template: `<button fxTooltip="Delete entry" tooltipShowDelay="200">x</button>`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const panel = () => document.querySelector('fx-tooltip-panel');

    const describedBy = document.getElementById(button.getAttribute('aria-describedby')!);
    expect(describedBy?.textContent).toBe('Delete entry');

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(199);
    expect(panel()).toBeNull();
    vi.advanceTimersByTime(1);
    TestBed.tick();
    expect(panel()?.textContent).toContain('Delete entry');

    button.dispatchEvent(new MouseEvent('mouseleave'));
    expect(panel()).toBeNull();
  });

  it('passes the tooltip CSS variables of the host to the overlay', () => {
    vi.useFakeTimers();
    @Component({
      imports: [FxTooltip],
      template: `<button fxTooltip="Careful" tooltipShowDelay="0" style="--fx-tooltip-bg: red">
        x
      </button>`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    TestBed.tick();
    const panel = document.querySelector('fx-tooltip-panel')!;
    expect(getComputedStyle(panel.parentElement!).getPropertyValue('--fx-tooltip-bg').trim()).toBe(
      'red',
    );
  });

  it('dismisses a visible tooltip on Escape without closing others, and leaves Escape alone otherwise', () => {
    vi.useFakeTimers();
    @Component({
      imports: [FxTooltip],
      template: `<button fxTooltip="Hint" tooltipShowDelay="0">x</button>`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const outer = vi.fn();
    document.body.addEventListener('keydown', outer);
    const escape = () =>
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    escape();
    expect(outer).toHaveBeenCalledTimes(1);

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    TestBed.tick();
    expect(document.querySelector('fx-tooltip-panel')).not.toBeNull();

    escape();
    expect(document.querySelector('fx-tooltip-panel')).toBeNull();
    expect(outer).toHaveBeenCalledTimes(1);

    button.dispatchEvent(new MouseEvent('mouseleave'));
    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    TestBed.tick();
    expect(document.querySelector('fx-tooltip-panel')).not.toBeNull();
    document.body.removeEventListener('keydown', outer);
  });

  it('does not show when tooltipDisabled turns true while the delay is running', () => {
    vi.useFakeTimers();
    @Component({
      imports: [FxTooltip],
      template: `<button fxTooltip="Hint" tooltipShowDelay="200" [tooltipDisabled]="off()">
        x
      </button>`,
    })
    class Host {
      readonly off = signal(false);
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(100);
    fixture.componentInstance.off.set(true);
    fixture.detectChanges();
    vi.advanceTimersByTime(200);
    TestBed.tick();
    expect(document.querySelector('fx-tooltip-panel')).toBeNull();
  });

  it('hides a visible tooltip when tooltipDisabled turns true', () => {
    vi.useFakeTimers();
    @Component({
      imports: [FxTooltip],
      template: `<button fxTooltip="Hint" tooltipShowDelay="0" [tooltipDisabled]="off()">
        x
      </button>`,
    })
    class Host {
      readonly off = signal(false);
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('button').dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    TestBed.tick();
    expect(document.querySelector('fx-tooltip-panel')).not.toBeNull();

    fixture.componentInstance.off.set(true);
    fixture.detectChanges();
    expect(document.querySelector('fx-tooltip-panel')).toBeNull();
  });

  it('shows a changed text while it is visible and hides when the text becomes empty', () => {
    vi.useFakeTimers();
    @Component({
      imports: [FxTooltip],
      template: `<button [fxTooltip]="hint()" tooltipShowDelay="0">x</button>`,
    })
    class Host {
      readonly hint = signal('Old');
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const panel = () => document.querySelector('fx-tooltip-panel');

    button.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(0);
    TestBed.tick();
    expect(panel()?.textContent).toContain('Old');

    fixture.componentInstance.hint.set('New');
    fixture.detectChanges();
    TestBed.tick();
    expect(panel()?.textContent).toContain('New');

    fixture.componentInstance.hint.set('');
    fixture.detectChanges();
    TestBed.tick();
    expect(panel()).toBeNull();
  });
});
