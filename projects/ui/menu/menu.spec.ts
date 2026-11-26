import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxMenu } from './menu';
import { FxMenuTrigger } from './menu-trigger';
import { FxMenuItem } from './menu.types';

describe('FxMenu', () => {
  it('opens from the trigger, runs the command and skips disabled items', async () => {
    const edit = vi.fn();
    const remove = vi.fn();
    @Component({
      imports: [FxMenu, FxMenuTrigger],
      template: `<button [fxMenuTrigger]="menu">Actions</button><fx-menu #menu [items]="items" />`,
    })
    class Host {
      items: FxMenuItem[] = [
        { label: 'Edit', command: edit },
        { separator: true },
        { label: 'Delete', command: remove, disabled: true },
      ];
    }
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const items = [...document.querySelectorAll<HTMLButtonElement>('[role=menuitem]')];
    expect(items.map((i) => i.textContent?.trim())).toEqual(['Edit', 'Delete']);

    expect(items[1].getAttribute('aria-disabled')).toBe('true');
    items[1].click();
    expect(remove).not.toHaveBeenCalled();
    items[0].click();
    await fixture.whenStable();
    expect(edit).toHaveBeenCalledOnce();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
  it('counts as closed right after closing and can be reopened at once (leave runs in the browser)', async () => {
    @Component({
      imports: [FxMenu, FxMenuTrigger],
      template: `<button [fxMenuTrigger]="menu">Actions</button
        ><fx-menu #menu [items]="[{ label: 'Edit' }]" />`,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const trigger: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const menus = () => document.querySelectorAll<HTMLElement>('[role=menu]');

    trigger.click();
    await fixture.whenStable();
    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menus()).toHaveLength(1);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });
});
