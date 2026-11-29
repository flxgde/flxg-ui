import { Component, Type, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FxListbox } from './listbox';

const KEY_CODES: Record<string, number> = {
  ArrowDown: 40,
  ArrowUp: 38,
  Enter: 13,
  End: 35,
  Home: 36,
};

/** The CDK key manager reads `keyCode`, the option list `key`. */
function press(element: Element, key: string): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode: KEY_CODES[key], bubbles: true, cancelable: true }),
  );
}

function mount<T>(host: Type<T>) {
  const fixture = TestBed.createComponent(host);
  const root: HTMLElement = fixture.nativeElement;
  return {
    host: fixture.componentInstance,
    root,
    list: () => root.querySelector<HTMLElement>('[role=listbox]')!,
    options: () => Array.from(root.querySelectorAll<HTMLElement>('[role=option]')),
    texts: () =>
      Array.from(root.querySelectorAll('[role=option]')).map((o) => o.textContent!.trim()),
    stable: async () => {
      await fixture.whenStable();
      await fixture.whenStable();
    },
  };
}

describe('FxListbox', () => {
  it('moves the active option with the keyboard, skips disabled ones and selects with Enter', async () => {
    @Component({
      imports: [FxListbox],
      template: `<fx-listbox [options]="options" [(value)]="value" />`,
    })
    class Host {
      readonly value = signal<unknown>(null);
      options = [{ label: 'A' }, { label: 'B', disabled: true }, { label: 'C' }];
    }
    const t = mount(Host);
    await t.stable();
    press(t.list(), 'ArrowDown');
    await t.stable();
    expect(t.list().getAttribute('aria-activedescendant')).toBe(t.options()[0].id);
    press(t.list(), 'ArrowDown');
    await t.stable();
    expect(t.list().getAttribute('aria-activedescendant')).toBe(t.options()[2].id);
    press(t.list(), 'Enter');
    await t.stable();
    expect(t.host.value()).toEqual({ label: 'C' });
    expect(t.options()[2].getAttribute('aria-selected')).toBe('true');
  });

  it('keeps the highlighted option when the options change underneath it', async () => {
    @Component({
      imports: [FxListbox],
      template: `<fx-listbox [options]="options()" [(value)]="value" />`,
    })
    class Host {
      readonly value = signal<unknown>(null);
      readonly options = signal([{ label: 'A' }, { label: 'B' }, { label: 'C' }]);
    }
    const t = mount(Host);
    await t.stable();
    press(t.list(), 'ArrowDown');
    press(t.list(), 'ArrowDown');
    await t.stable();
    const highlighted = () => t.list().getAttribute('aria-activedescendant');
    expect(highlighted()).toBe(t.options()[1].id);

    t.host.options.set([{ label: 'X' }, { label: 'A' }, { label: 'B' }, { label: 'C' }]);
    await t.stable();
    expect(highlighted()).toBe(t.options()[2].id);
    expect(t.options()[2].textContent).toContain('B');
    press(t.list(), 'Enter');
    await t.stable();
    expect(t.host.value()).toEqual({ label: 'B' });

    // the highlighted option disappears: nothing stale stays highlighted
    t.host.options.set([{ label: 'A' }, { label: 'C' }]);
    await t.stable();
    expect(highlighted()).toBeNull();
    press(t.list(), 'Enter');
    await t.stable();
    expect(t.host.value()).toEqual({ label: 'B' });
  });

  it('keeps the highlight on a re-fetched object with the same dataKey', async () => {
    @Component({
      imports: [FxListbox],
      template: `<fx-listbox
        [options]="options()"
        optionLabel="label"
        dataKey="id"
        [(value)]="value"
      />`,
    })
    class Host {
      readonly value = signal<unknown>(null);
      readonly options = signal([
        { id: 1, label: 'A' },
        { id: 2, label: 'B' },
      ]);
    }
    const t = mount(Host);
    await t.stable();
    press(t.list(), 'ArrowDown');
    press(t.list(), 'ArrowDown');
    await t.stable();
    t.host.options.set([
      { id: 1, label: 'A' },
      { id: 2, label: 'B (renamed)' },
    ]);
    await t.stable();
    expect(t.list().getAttribute('aria-activedescendant')).toBe(t.options()[1].id);
    press(t.list(), 'Enter');
    await t.stable();
    expect(t.host.value()).toEqual({ id: 2, label: 'B (renamed)' });
  });

  it('collects several values, toggles them off and matches objects deeply', async () => {
    @Component({
      imports: [FxListbox, FormsModule],
      template: `<fx-listbox
        [options]="options"
        optionLabel="name"
        multiple
        checkbox
        [(ngModel)]="model"
      />`,
    })
    class Host {
      model: unknown[] = [{ name: 'B' }];
      options = [{ name: 'A' }, { name: 'B' }, { name: 'C' }];
    }
    const t = mount(Host);
    await t.stable();
    expect(t.options()[1].getAttribute('aria-selected')).toBe('true');
    t.options()[0].click();
    t.options()[2].click();
    await t.stable();
    expect(t.host.model).toEqual([{ name: 'B' }, { name: 'A' }, { name: 'C' }]);
    t.options()[2].click();
    await t.stable();
    expect(t.host.model).toEqual([{ name: 'B' }, { name: 'A' }]);
  });

  it('filters the options and explains an empty result', async () => {
    @Component({ imports: [FxListbox], template: `<fx-listbox [options]="options" filter />` })
    class Host {
      options = ['Apple', 'Banana', 'Berry'];
    }
    const t = mount(Host);
    await t.stable();
    const input = t.root.querySelector('input')!;
    input.value = 'b';
    input.dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.texts()).toEqual(['Banana', 'Berry']);
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.root.textContent).toContain('No results found');
  });

  it('renders groups as labelled groups and navigates across them', async () => {
    @Component({
      imports: [FxListbox],
      template: `<fx-listbox [options]="groups" group optionLabel="n" filter filterBy="n" />`,
    })
    class Host {
      groups = [
        { label: 'Fruit', items: [{ n: 'Apple' }, { n: 'Pear' }] },
        { label: 'Veg', items: [{ n: 'Leek' }] },
      ];
    }
    const t = mount(Host);
    await t.stable();
    const groups = Array.from(t.root.querySelectorAll('[role=group]'));
    expect(groups.length).toBe(2);
    const header = t.root.querySelector(`[id="${groups[1].getAttribute('aria-labelledby')}"]`);
    expect(header?.textContent?.trim()).toBe('Veg');
    expect(groups[1].querySelectorAll('[role=option]').length).toBe(1);

    const input = t.root.querySelector('input')!;
    for (let i = 0; i < 3; i++) press(input, 'ArrowDown'); // Apple, Pear, Leek (across the border)
    await t.stable();
    expect(input.getAttribute('aria-activedescendant')).toBe(t.options()[2].id);

    input.value = 'leek';
    input.dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.root.querySelectorAll('[role=group]').length).toBe(1);
  });

  it('renders only a window of a long list, takes focus on click and reaches the last option', async () => {
    @Component({
      imports: [FxListbox],
      template: `<fx-listbox [options]="options" [(value)]="value" virtualScroll />`,
    })
    class Host {
      readonly value = signal<unknown>(null);
      options = Array.from({ length: 1000 }, (_, i) => `Item ${i + 1}`);
    }
    const t = mount(Host);
    await t.stable();
    expect(t.options().length).toBeGreaterThan(0);
    expect(t.options().length).toBeLessThan(100);
    expect(t.options()[0].getAttribute('aria-setsize')).toBe('1000');
    t.options()[0].click();
    await t.stable();
    expect(document.activeElement).toBe(t.list());
    press(t.list(), 'ArrowDown');
    press(t.list(), 'Enter');
    await t.stable();
    expect(t.host.value()).toBe('Item 2');
    press(t.list(), 'End');
    await t.stable();
    expect(t.list().getAttribute('aria-activedescendant')).toMatch(/-999$/);
    press(t.list(), 'Enter');
    await t.stable();
    expect(t.host.value()).toBe('Item 1000');
  });
});
