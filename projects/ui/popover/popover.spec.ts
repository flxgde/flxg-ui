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
});
