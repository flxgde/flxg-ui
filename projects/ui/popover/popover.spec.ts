import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxPopover } from './popover';
import { FxPopoverTrigger } from './popover-trigger';

describe('FxPopover', () => {
  it('toggles via trigger, moves focus inside and returns it on Escape', async () => {
    @Component({
      imports: [FxPopover, FxPopoverTrigger],
      template: `
        <button id="trigger" [fxPopoverTrigger]="pop">Open</button>
        <fx-popover #pop aria-label="Filter"><input id="inner" /></fx-popover>
      `,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('#trigger');
    trigger.focus();

    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const dialog = document.querySelector<HTMLElement>('[role=dialog][aria-label=Filter]')!;
    expect(trigger.getAttribute('aria-controls')).toBe(dialog.id);
    expect(document.activeElement?.id).toBe('inner');

    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector('#inner')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('focuses the first enabled control, skipping disabled ones', async () => {
    @Component({
      imports: [FxPopover, FxPopoverTrigger],
      template: `
        <button id="trigger" [fxPopoverTrigger]="pop">Open</button>
        <fx-popover #pop aria-label="Filter">
          <button disabled>Off</button>
          <div contenteditable="false">Static</div>
          <input id="inner" />
        </fx-popover>
      `,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('#trigger').click();
    await fixture.whenStable();
    expect(document.activeElement?.id).toBe('inner');
  });

  it('a popover that is closing does not swallow the next Escape', async () => {
    @Component({
      imports: [FxPopover, FxPopoverTrigger],
      template: `
        <button id="trigger" [fxPopoverTrigger]="pop">Open</button>
        <fx-popover #pop aria-label="Filter"><input id="inner" /></fx-popover>
      `,
    })
    class Host {}
    // jsdom has no stylesheet: give the overlay a transition so that it stays attached while it leaves.
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = '.cdk-overlay-pane { transition-duration: 1s; }';
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('#trigger');
    trigger.click();
    await fixture.whenStable();
    const escape = () =>
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(escape());
    // right away: the overlay is still attached while it leaves
    const next = escape();
    trigger.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
    style.remove();
  });

  it('an outside click does not take focus away from the clicked control', async () => {
    @Component({
      imports: [FxPopover, FxPopoverTrigger],
      template: `
        <button id="trigger" [fxPopoverTrigger]="pop">Open</button>
        <input id="outside" />
        <fx-popover #pop aria-label="Filter"><input id="inner" /></fx-popover>
      `,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('#trigger');
    trigger.click();
    await fixture.whenStable();
    const outside: HTMLInputElement = fixture.nativeElement.querySelector('#outside');
    // the browser focuses on mousedown, the CDK reports the outside pointer event on click
    outside.focus();
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(outside);
  });
});
