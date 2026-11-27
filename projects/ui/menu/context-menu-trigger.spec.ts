import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxContextMenuTrigger } from './context-menu-trigger';
import { FxMenu } from './menu';
import { FxMenuItem } from './menu.types';

describe('FxContextMenuTrigger', () => {
  @Component({
    imports: [FxMenu, FxContextMenuTrigger],
    template: `<button [fxContextMenuTrigger]="menu" [fxContextMenuDisabled]="disabled()">
        Row</button
      ><fx-menu #menu [items]="items" />`,
  })
  class Host {
    readonly disabled = signal(false);
    readonly items: FxMenuItem[] = [
      { label: 'Open' },
      { label: 'Share', items: [{ label: 'Link' }] },
    ];
  }

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const target: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    const contextmenu = async () => {
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
      target.dispatchEvent(event);
      await fixture.whenStable();
      return event;
    };
    return { fixture, target, contextmenu };
  }
  const menus = () => document.querySelectorAll('[role=menu]');

  it('opens at the pointer with submenu triggers and closes on Escape with focus back on the target', async () => {
    const { fixture, target, contextmenu } = await setup();
    target.focus();
    const event = await contextmenu();
    expect(event.defaultPrevented).toBe(true);
    expect(menus()).toHaveLength(1);
    const items = [...document.querySelectorAll('[role=menuitem]')];
    expect(items.map((i) => i.getAttribute('aria-haspopup'))).toEqual([null, 'menu']);

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(target);
  });

  it('does not open when disabled and leaves the native menu alone', async () => {
    const { fixture, contextmenu } = await setup();
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    const event = await contextmenu();
    expect(event.defaultPrevented).toBe(false);
    expect(menus()).toHaveLength(0);
  });
});
