import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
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
  describe('items', () => {
    @Component({
      imports: [FxMenu, FxMenuTrigger],
      template: `<button [fxMenuTrigger]="menu">Actions</button
        ><fx-menu #menu [items]="items" [tiered]="tiered" />`,
    })
    class Host {
      items: FxMenuItem[] = [];
      tiered = false;
    }
    @Component({ template: '' })
    class Page {}

    async function open(items: FxMenuItem[], router = true, tiered = false) {
      TestBed.configureTestingModule({
        providers: router ? [provideRouter([{ path: 'orders', component: Page }])] : [],
      });
      const fixture = TestBed.createComponent(Host);
      fixture.componentInstance.items = items;
      fixture.componentInstance.tiered = tiered;
      await fixture.whenStable();
      fixture.nativeElement.querySelector('button').click();
      await fixture.whenStable();
      return fixture;
    }
    const entries = () => [...document.querySelectorAll<HTMLElement>('[role=menuitem]')];

    it('renders groups with their children and hides items with visible: false', async () => {
      await open([
        { label: 'Files', items: [{ label: 'Open' }, { label: 'Secret', visible: false }] },
        { label: 'Hidden group', visible: false, items: [{ label: 'Nope' }] },
        { label: 'Empty group', items: [{ label: 'Gone', visible: false }] },
        { label: 'Quit' },
      ]);
      const group = document.querySelector<HTMLElement>('[role=group]')!;
      expect(document.querySelectorAll('[role=group]')).toHaveLength(1);
      expect(
        document.getElementById(group.getAttribute('aria-labelledby')!)?.textContent?.trim(),
      ).toBe('Files');
      expect(entries().map((e) => e.textContent?.trim())).toEqual(['Open', 'Quit']);
      expect(document.body.textContent).not.toContain('Empty group');
    });

    it('passes the event and the item to command', async () => {
      const command = vi.fn();
      const item: FxMenuItem = { label: 'Edit', command };
      await open([item]);
      entries()[0].click();
      expect(command).toHaveBeenCalledWith({ originalEvent: expect.any(MouseEvent), item });
    });

    it('navigates router link items and renders url items as links', async () => {
      const fixture = await open([
        { label: 'Orders', routerLink: ['/orders'] },
        { label: 'Docs', url: 'https://example.com/docs', target: '_blank' },
      ]);
      const [orders, docs] = entries();
      expect(docs.getAttribute('href')).toBe('https://example.com/docs');
      expect(docs.getAttribute('rel')).toBe('noopener');
      orders.click();
      await fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/orders');
    });
    it('runs command and navigation when Space is pressed on link items', async () => {
      const command = vi.fn();
      const fixture = await open([
        { label: 'Orders', routerLink: ['/orders'], command },
        { label: 'Top', url: '#top', command },
      ]);
      const space = () =>
        new KeyboardEvent('keydown', { key: ' ', keyCode: 32, bubbles: true, cancelable: true });
      entries()[0].dispatchEvent(space());
      await fixture.whenStable();
      expect(command).toHaveBeenCalledOnce();
      expect(TestBed.inject(Router).url).toBe('/orders');

      fixture.nativeElement.querySelector('button').click();
      await fixture.whenStable();
      entries()[1].dispatchEvent(space());
      expect(command).toHaveBeenCalledTimes(2);
    });

    it('opens submenus with the keyboard and closes the whole menu from a nested command', async () => {
      const save = vi.fn();
      const fixture = await open(
        [{ label: 'File', items: [{ label: 'Save', command: save }, { label: 'Export' }] }],
        false,
        true,
      );
      const key = (el: Element, k: string, code: number) =>
        el.dispatchEvent(
          new KeyboardEvent('keydown', { key: k, keyCode: code, bubbles: true, cancelable: true }),
        );
      const file = entries()[0];
      expect(file.getAttribute('aria-haspopup')).toBe('menu');
      key(file, 'ArrowRight', 39);
      await fixture.whenStable();
      expect(document.querySelectorAll('[role=menu]')).toHaveLength(2);
      expect(document.activeElement?.textContent?.trim()).toBe('Save');

      key(document.activeElement!, 'ArrowLeft', 37);
      await fixture.whenStable();
      expect(document.activeElement).toBe(file);

      key(file, 'ArrowRight', 39);
      await fixture.whenStable();
      (document.activeElement as HTMLElement).click();
      await fixture.whenStable();
      expect(save).toHaveBeenCalledOnce();
      expect(fixture.nativeElement.querySelector('button').getAttribute('aria-expanded')).toBe(
        'false',
      );
      expect(document.querySelectorAll('[role=menu]')).toHaveLength(0);
    });

    it('does not open a disabled submenu', async () => {
      const command = vi.fn();
      const fixture = await open(
        [{ label: 'File', disabled: true, items: [{ label: 'Save', command }] }],
        false,
        true,
      );
      const file = entries()[0];
      file.click();
      file.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39, bubbles: true }),
      );
      await fixture.whenStable();
      expect(document.querySelectorAll('[role=menu]')).toHaveLength(1);
    });

    it('shows reassigned children when a submenu is opened again', async () => {
      const fixture = await open([{ label: 'File', items: [{ label: 'Old' }] }], false, true);
      const openSub = async () => {
        entries()[0].dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39, bubbles: true }),
        );
        await fixture.whenStable();
      };
      await openSub();
      expect(document.activeElement?.textContent?.trim()).toBe('Old');
      document.activeElement!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowLeft', keyCode: 37, bubbles: true }),
      );
      await fixture.whenStable();
      fixture.componentInstance.items = [{ label: 'File', items: [{ label: 'New' }] }];
      fixture.detectChanges();
      await fixture.whenStable();
      await openSub();
      expect(document.activeElement?.textContent?.trim()).toBe('New');
    });

    it('renders groups only at the root; deeper items are named submenus', async () => {
      const fixture = await open([
        {
          label: 'G',
          items: [{ label: 'More', items: [{ label: 'Deep', items: [{ label: 'X' }] }] }],
        },
        {
          label: 'Hollow',
          items: [{ label: 'Inner', items: [{ label: 'Gone', visible: false }] }],
        },
      ]);
      const more = entries()[0];
      expect(entries().map((e) => e.getAttribute('aria-haspopup'))).toEqual(['menu']);
      more.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', keyCode: 39, bubbles: true }),
      );
      await fixture.whenStable();
      const menus = document.querySelectorAll('[role=menu]');
      expect(menus).toHaveLength(2);
      expect(document.querySelectorAll('[role=group]')).toHaveLength(1);
      expect(document.getElementById(menus[1].getAttribute('aria-labelledby')!)).toBe(more);
    });

    it('does nothing for disabled link items', async () => {
      const command = vi.fn();
      const fixture = await open([
        { label: 'Orders', routerLink: ['/orders'], disabled: true, command },
        { label: 'Top', url: '#top', disabled: true, command },
      ]);
      const [orders, top] = entries();
      expect(top.getAttribute('href')).toBeNull();
      orders.click();
      top.click();
      await fixture.whenStable();
      expect(command).not.toHaveBeenCalled();
      expect(TestBed.inject(Router).url).toBe('/');
    });

    it('renders url and command items without a router', async () => {
      await open(
        [
          { label: 'Docs', url: '#docs' },
          { label: 'Run', command: vi.fn() },
        ],
        false,
      );
      expect(entries().map((e) => e.textContent?.trim())).toEqual(['Docs', 'Run']);
    });
  });
});
