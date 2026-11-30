import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxSeverity } from '@flxgde/ui';
import { FxMessage } from './message';

describe('FxMessage', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.querySelector('#fx-message-test-host')?.remove();
  });

  it('is announced as alert for warn and danger, otherwise as status', async () => {
    @Component({
      imports: [FxMessage],
      template: `<fx-message [severity]="severity()">Text</fx-message>`,
    })
    class Host {
      readonly severity = signal<FxSeverity>('info');
    }
    const fixture = TestBed.createComponent(Host);
    const role = () => fixture.nativeElement.querySelector('fx-message').getAttribute('role');
    await fixture.whenStable();
    expect(role()).toBe('status');
    for (const [severity, expected] of [
      ['warn', 'alert'],
      ['danger', 'alert'],
      ['success', 'status'],
    ] as const) {
      fixture.componentInstance.severity.set(severity);
      await fixture.whenStable();
      expect(role()).toBe(expected);
    }
  });

  it('hides and emits closed on the close button and after life', async () => {
    vi.useFakeTimers();
    const closed = vi.fn();
    @Component({
      imports: [FxMessage],
      template: `
        <fx-message id="manual" closable (closed)="closed()">A</fx-message>
        <fx-message id="timed" [life]="1000" (closed)="closed()">B</fx-message>
      `,
    })
    class Host {
      closed = closed;
    }
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const el = (id: string): HTMLElement => fixture.nativeElement.querySelector(`#${id}`);

    el('manual').querySelector('button')!.click();
    fixture.detectChanges();
    expect(el('manual').hidden).toBe(true);
    expect(closed).toHaveBeenCalledTimes(1);

    expect(el('timed').hidden).toBe(false);
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(el('timed').hidden).toBe(true);
    expect(closed).toHaveBeenCalledTimes(2);
  });

  it('moves the focus out of the message when its close button is used', async () => {
    @Component({
      imports: [FxMessage],
      template: `
        <fx-message closable>A</fx-message>
        <button id="after">After</button>
      `,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    fixture.nativeElement.id = 'fx-message-test-host';
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const close = fixture.nativeElement.querySelector('fx-message button') as HTMLButtonElement;
    close.focus();
    close.click();
    fixture.detectChanges();

    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('#after'));
  });
});
