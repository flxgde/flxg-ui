import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxAvatar } from './avatar';

describe('FxAvatar', () => {
  it('falls back to the label when the image fails to load', async () => {
    @Component({
      imports: [FxAvatar],
      template: `<fx-avatar image="/missing.png" label="AL" />`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement.querySelector('fx-avatar');

    host.querySelector('img')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(host.querySelector('img')).toBeNull();
    expect(host.textContent?.trim()).toBe('AL');
    expect(host.getAttribute('role')).toBe('img');
    expect(host.getAttribute('aria-label')).toBe('AL');
  });
});
