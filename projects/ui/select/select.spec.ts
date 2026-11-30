import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FxFloatLabel } from '@flxgde/ui/field';
import { FxSelect } from './select';

const KEY_CODES: Record<string, number> = { ArrowDown: 40, Enter: 13, Escape: 27 };

function press(element: Element, key: string): void {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode: KEY_CODES[key], bubbles: true, cancelable: true }),
  );
}

function mount<T>(host: new () => T) {
  const fixture = TestBed.createComponent(host);
  const root: HTMLElement = fixture.nativeElement;
  return {
    host: fixture.componentInstance,
    root,
    trigger: () => root.querySelector<HTMLElement>('[role=combobox]')!,
    options: () =>
      Array.from(document.querySelectorAll<HTMLElement>('.cdk-overlay-container [role=option]')),
    stable: async () => {
      await fixture.whenStable();
      await fixture.whenStable();
    },
  };
}

const CITIES = ['Berlin', 'Vienna', 'Zurich'];

describe('FxSelect', () => {
  it('a popup that is closing does not swallow the next Escape', async () => {
    @Component({
      imports: [FxSelect, FormsModule],
      template: `<fx-select [options]="cities" [(ngModel)]="city" />`,
    })
    class Host {
      cities = CITIES;
      city: string | null = null;
    }
    const t = mount(Host);
    await t.stable();
    press(t.trigger(), 'ArrowDown');
    await t.stable();
    press(t.trigger(), 'Escape');
    // right away: the overlay is still attached while it leaves
    const next = new KeyboardEvent('keydown', {
      key: 'Escape',
      keyCode: 27,
      bubbles: true,
      cancelable: true,
    });
    t.trigger().dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
  });

  it('opens with the keyboard, selects with Enter and returns focus to the trigger', async () => {
    @Component({
      imports: [FxSelect, FormsModule],
      template: `<fx-select [options]="cities" [(ngModel)]="city" />`,
    })
    class Host {
      cities = CITIES;
      city: string | null = null;
    }
    const t = mount(Host);
    await t.stable();
    expect(t.trigger().getAttribute('aria-expanded')).toBe('false');
    press(t.trigger(), 'ArrowDown');
    await t.stable();
    expect(t.trigger().getAttribute('aria-expanded')).toBe('true');
    expect(t.options().length).toBe(3);
    press(t.trigger(), 'ArrowDown');
    await t.stable();
    expect(t.trigger().getAttribute('aria-activedescendant')).toBe(t.options()[1].id);
    press(t.trigger(), 'Enter');
    await t.stable();
    expect(t.host.city).toBe('Vienna');
    expect(t.options().length).toBe(0);
    expect(t.trigger().textContent).toContain('Vienna');
    expect(document.activeElement).toBe(t.trigger());
  });

  it('closes on Escape without changing the value and on a click outside', async () => {
    @Component({
      imports: [FxSelect],
      template: `<fx-select [options]="cities" [(value)]="city" />`,
    })
    class Host {
      cities = CITIES;
      readonly city = signal<unknown>('Berlin');
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    expect(t.options().length).toBe(3);
    press(t.trigger(), 'ArrowDown');
    press(document.body, 'Escape');
    await t.stable();
    expect(t.options().length).toBe(0);
    expect(t.host.city()).toBe('Berlin');

    t.trigger().click();
    await t.stable();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    document.body.click();
    await t.stable();
    expect(t.options().length).toBe(0);
  });

  it('filters in the popup, focuses the filter input and selects the active match', async () => {
    @Component({
      imports: [FxSelect, FormsModule],
      template: `<fx-select [options]="cities" filter [(ngModel)]="city" />`,
    })
    class Host {
      cities = CITIES;
      city: string | null = null;
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    const input = document.querySelector<HTMLInputElement>('.cdk-overlay-container input')!;
    expect(document.activeElement).toBe(input);
    input.value = 'zu';
    input.dispatchEvent(new Event('input'));
    await t.stable();
    expect(t.options().map((o) => o.textContent!.trim())).toEqual(['Zurich']);
    press(input, 'Enter');
    await t.stable();
    expect(t.host.city).toBe('Zurich');
    expect(document.activeElement).toBe(t.trigger());
  });

  it('marks touched and resets the filter on close; a disabled control does not open', async () => {
    @Component({
      imports: [FxSelect, ReactiveFormsModule],
      template: `<fx-select [options]="cities" filter [formControl]="city" />`,
    })
    class Host {
      cities = CITIES;
      readonly city = new FormControl<string | null>(null);
    }
    const t = mount(Host);
    await t.stable();
    t.trigger().click();
    await t.stable();
    const input = document.querySelector<HTMLInputElement>('.cdk-overlay-container input')!;
    input.value = 'zu';
    input.dispatchEvent(new Event('input'));
    press(input, 'Escape');
    await t.stable();
    expect(t.host.city.touched).toBe(true);

    t.trigger().click();
    await t.stable();
    expect(t.options()).toHaveLength(3);
    press(document.body, 'Escape');
    await t.stable();

    t.host.city.disable();
    await t.stable();
    t.trigger().click();
    press(t.trigger(), 'ArrowDown');
    await t.stable();
    expect(t.options()).toHaveLength(0);
  });

  it('clears to null and shows the label of values written by a reactive form', async () => {
    @Component({
      imports: [FxSelect, ReactiveFormsModule],
      template: `
        <fx-select
          [options]="cities"
          optionLabel="name"
          optionValue="id"
          showClear
          [formControl]="byId"
        />
        <fx-select [options]="cities" optionLabel="name" dataKey="id" [formControl]="byObject" />
      `,
    })
    class Host {
      cities = [
        { id: 1, name: 'Berlin' },
        { id: 2, name: 'Vienna' },
      ];
      byId = new FormControl<number | null>(null);
      byObject = new FormControl<unknown>(null);
    }
    const t = mount(Host);
    await t.stable();
    const triggers = Array.from(t.root.querySelectorAll('[role=combobox]'));
    t.host.byId.setValue(2);
    t.host.byObject.setValue({ id: 2, name: 'stale copy' }); // re-fetched object, matched by dataKey
    await t.stable();
    expect(triggers[0].textContent).toContain('Vienna');
    expect(triggers[1].textContent).toContain('Vienna');
    t.root.querySelector<HTMLElement>('button:not([role=combobox])')!.click();
    await t.stable();
    expect(t.host.byId.value).toBeNull();
    expect(triggers[0].textContent).not.toContain('Vienna');
  });

  it('keeps a float label active while the popup is open and after selecting', async () => {
    @Component({
      imports: [FxSelect, FxFloatLabel],
      template: `<fx-float-label>
        <fx-select inputId="c" [options]="cities" [(value)]="city" />
        <label for="c">City</label>
      </fx-float-label>`,
    })
    class Host {
      cities = CITIES;
      readonly city = signal<unknown>(null);
    }
    const t = mount(Host);
    await t.stable();
    const label = t.root.querySelector('fx-float-label')!;
    expect(label.hasAttribute('data-active')).toBe(false);
    t.trigger().click();
    await t.stable();
    t.root.ownerDocument.body.focus();
    await t.stable();
    expect(label.hasAttribute('data-active')).toBe(true);
    t.options()[0].click();
    await t.stable();
    expect(label.hasAttribute('data-active')).toBe(true);
  });
});
