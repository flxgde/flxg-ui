import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FxContextMenuTrigger } from './context-menu-trigger';
import { FxMenu } from './menu';
import { FxMenuTrigger } from './menu-trigger';
import { FxMenuItem } from './menu.types';

describe('FxContextMenuTrigger', () => {
  @Component({
    imports: [FxMenu, FxContextMenuTrigger, FxMenuTrigger],
    template: `<div [fxContextMenuTrigger]="menu" [fxContextMenuDisabled]="disabled()">Row</div>
      <button id="regular" [fxMenuTrigger]="menu">Actions</button><button id="other">Other</button
      ><fx-menu #menu [items]="items" />`,
  })
  class Host {
    readonly disabled = signal(false);
    readonly items: FxMenuItem[] = [{ label: 'Share', items: [{ label: 'Link' }] }];
  }

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const target = el.querySelector<HTMLElement>('div')!;
    const contextmenu = async () => {
      const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 });
      target.dispatchEvent(event);
      await fixture.whenStable();
      return event;
    };
    return { fixture, el, target, contextmenu };
  }
  const menus = () => document.querySelectorAll('[role=menu]');
  const items = () => [...document.querySelectorAll('[role=menuitem]')];
  const tick = () => new Promise((resolve) => setTimeout(resolve));

  it('opens tiered, makes the host focusable and returns focus to it after Escape', async () => {
    const { fixture, target, contextmenu } = await setup();
    expect(target.getAttribute('tabindex')).toBe('0');
    const event = await contextmenu();
    expect(event.defaultPrevented).toBe(true);
    expect(items().map((i) => i.getAttribute('aria-haspopup'))).toEqual(['menu']);

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    await fixture.whenStable();
    await tick();
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(target);
  });

  it('does not steal focus when the menu closes by a click elsewhere', async () => {
    const { fixture, el, target, contextmenu } = await setup();
    await contextmenu();
    el.querySelector<HTMLElement>('#other')!.focus();
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
    await tick();
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).not.toBe(target);
  });

  it('leaves the same fx-menu untiered for the regular trigger', async () => {
    const { fixture, el, contextmenu } = await setup();
    await contextmenu();
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    await fixture.whenStable();
    el.querySelector<HTMLElement>('#regular')!.click();
    await fixture.whenStable();
    expect(items().map((i) => i.textContent?.trim())).toEqual(['Link']);
    expect(document.querySelector('[role=group]')?.textContent).toContain('Share');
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
