import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxButton } from './button';

describe('FxButton', () => {
  it('disables buttons while loading and disables links accessibly', async () => {
    @Component({
      imports: [FxButton],
      template: `
        <button fxButton [loading]="loading()">Save</button>
        <a fxButton href="#" [disabled]="loading()">Link</a>
      `,
    })
    class Host {
      readonly loading = signal(false);
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(button.disabled).toBe(false);

    fixture.componentInstance.loading.set(true);
    await fixture.whenStable();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
  });
});
