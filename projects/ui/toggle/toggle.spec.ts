import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxToggle } from './toggle';

describe('FxToggle', () => {
  // Space/Enter are native semantics of the inner <button> (jsdom does not synthesize the click), so only the
  // click is tested.
  it('is a switch whose aria-checked follows the value and toggles on click', async () => {
    @Component({
      imports: [FxToggle],
      template: `<fx-toggle [(value)]="on">Dark mode</fx-toggle>`,
    })
    class Host {
      readonly on = signal(false);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector('[role=switch]');
    expect(toggle.getAttribute('aria-checked')).toBe('false');

    toggle.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.on()).toBe(true);
    expect(toggle.getAttribute('aria-checked')).toBe('true');

    fixture.componentInstance.on.set(false);
    await fixture.whenStable();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });
});
